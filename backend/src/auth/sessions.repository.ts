/**
 * Data access for sessions: issuing an opaque token for a signed-in user.
 */
import { randomUUID } from "node:crypto";

import { Injectable } from "@nestjs/common";

import { db } from "../db";
import { sessions } from "../schema";

@Injectable()
export class SessionsRepository {
  /** Creates a session for the given user and returns its opaque token. */
  async create(userId: string): Promise<string> {
    const token = randomUUID();
    const database = await db();
    await database
      .insert(sessions)
      .values({ id: randomUUID(), userId, token, createdAt: new Date() });
    return token;
  }
}
