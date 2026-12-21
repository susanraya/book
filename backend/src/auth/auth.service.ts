/**
 * Logic for Auth.
 */
import { randomUUID } from "node:crypto";

import { ConflictException, Injectable, BadRequestException } from "@nestjs/common";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";

import { db } from "../db";
import { AUTH_EMAIL_ALREADY_REGISTERED, AUTH_MISSING_FIELDS } from "../errors";
import { users } from "../schema";

import { RegisterDto, RegisterResponseDto } from "./dto/register.dto";

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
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
}
