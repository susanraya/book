/**
 * Logic for Auth.
 */
import { randomUUID } from "node:crypto";

import {
  ConflictException,
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from "@nestjs/common";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";

import { db } from "../db";
import { AUTH_EMAIL_ALREADY_REGISTERED, AUTH_MISSING_FIELDS, AUTH_SIGN_IN_FAILED } from "../errors";
import { users } from "../schema";

import { RegisterDto, RegisterResponseDto } from "./dto/register.dto";
import { SignInDto, SignInResponseDto } from "./dto/sign-in.dto";
import { sessionInactivityTimeoutMs } from "./session-config";
import { SessionsRepository } from "./sessions.repository";

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(private readonly sessionsRepository: SessionsRepository) {}

  async register(body: RegisterDto): Promise<RegisterResponseDto> {
    const email = body?.email;
    const password = body?.password;
    if (!email || !password) {
      throw new BadRequestException({
        code: AUTH_MISSING_FIELDS.code,
        message: AUTH_MISSING_FIELDS.message,
      });
    }

    const database = await db();
    const existing = await database.select().from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      throw new ConflictException({
        code: AUTH_EMAIL_ALREADY_REGISTERED.code,
        message: AUTH_EMAIL_ALREADY_REGISTERED.message,
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const [created] = await database
      .insert(users)
      .values({ id: randomUUID(), email, passwordHash })
      .returning({ id: users.id, email: users.email });

    return { id: created.id, email: created.email };
  }

  async signIn(body: SignInDto): Promise<SignInResponseDto> {
    const email = body?.email;
    const password = body?.password;
    // A generic rejection message: it must not hint whether the email is registered or
    // whether the password was the part that was wrong.
    const rejected = () =>
      new UnauthorizedException({
        code: AUTH_SIGN_IN_FAILED.code,
        message: "Those sign-in details did not work. Please try again.",
      });

    if (!email || !password) {
      throw rejected();
    }

    const database = await db();
    const [account] = await database.select().from(users).where(eq(users.email, email));
    if (!account) {
      throw rejected();
    }

    const matches = await bcrypt.compare(password, account.passwordHash);
    if (!matches) {
      throw rejected();
    }

    const sessionToken = await this.sessionsRepository.create(account.id);
    const expiresAt = new Date(Date.now() + sessionInactivityTimeoutMs()).toISOString();
    return { sessionToken, expiresAt };
  }

  /** Revokes the current session's token so it can no longer be used. */
  async signOut(token: string): Promise<void> {
    await this.sessionsRepository.revoke(token);
  }
}
