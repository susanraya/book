/**
 * Data access for sessions: issuing an opaque token for a signed-in user, validating it on
 * later requests, and revoking it on sign-out.
 */
import { randomUUID } from "node:crypto";

import { Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";

import { db } from "../db";
import { sessions } from "../schema";

import { sessionInactivityTimeoutMs } from "./session-config";

export type ValidSession = { userId: string; token: string };

@Injectable()
export class SessionsRepository {
  /** Creates a session for the given user and returns its opaque token. */
  async create(userId: string): Promise<string> {
    const token = randomUUID();
    const now = new Date();
    const database = await db();
    await database
      .insert(sessions)
      .values({ id: randomUUID(), userId, token, createdAt: now, lastActivityAt: now });
    return token;
  }

  /**
   * Validates a token: it must name a session that still exists and that has not gone
   * past its configured inactivity expiry. A valid session has its activity touched, which
   * extends it; an expired one is revoked so it cannot be reused.
   */
  async validate(token: string): Promise<ValidSession | undefined> {
    const database = await db();
    const [session] = await database.select().from(sessions).where(eq(sessions.token, token));
    if (!session) {
      return undefined;
    }

    const elapsedMs = Date.now() - session.lastActivityAt.getTime();
    if (elapsedMs > sessionInactivityTimeoutMs()) {
      await database.delete(sessions).where(eq(sessions.token, token));
      return undefined;
    }

    await database
      .update(sessions)
      .set({ lastActivityAt: new Date() })
      .where(eq(sessions.token, token));
    return { userId: session.userId, token: session.token };
  }

  /** Revokes a session's token server-side so it can no longer be used. */
  async revoke(token: string): Promise<void> {
    const database = await db();
    await database.delete(sessions).where(eq(sessions.token, token));
  }
}
