import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { SessionsRepository } from "../../src/auth/sessions.repository";
import { db } from "../../src/db";
import { sessions, users } from "../../src/schema";

describe("SessionsRepository", () => {
  let repository: SessionsRepository;
  let userId: string;
  const originalTimeout = process.env.SESSION_INACTIVITY_TIMEOUT_SECONDS;

  beforeEach(async () => {
    repository = new SessionsRepository();
    userId = randomUUID();
    const database = await db();
    await database
      .insert(users)
      .values({ id: userId, email: `${randomUUID()}@example.com`, passwordHash: "hash" });
  });

  afterEach(() => {
    if (originalTimeout === undefined) {
      delete process.env.SESSION_INACTIVITY_TIMEOUT_SECONDS;
    } else {
      process.env.SESSION_INACTIVITY_TIMEOUT_SECONDS = originalTimeout;
    }
  });

  it("ac006 revoke deletes the session so its token is no longer valid", async () => {
    const token = await repository.create(userId);

    await repository.revoke(token);

    const result = await repository.validate(token);
    expect(result).toBeUndefined();
    const database = await db();
    const [row] = await database.select().from(sessions).where(eq(sessions.token, token));
    expect(row).toBeUndefined();
  });

  it("ac008 validate rejects a token whose session has passed its configured inactivity expiry", async () => {
    process.env.SESSION_INACTIVITY_TIMEOUT_SECONDS = "1";
    const token = await repository.create(userId);
    const database = await db();
    const past = new Date(Date.now() - 5_000);
    await database.update(sessions).set({ lastActivityAt: past }).where(eq(sessions.token, token));

    const result = await repository.validate(token);

    expect(result).toBeUndefined();
    const [row] = await database.select().from(sessions).where(eq(sessions.token, token));
    expect(row).toBeUndefined();
  });

  it("ac008 validate accepts a token still within its inactivity expiry and extends it", async () => {
    process.env.SESSION_INACTIVITY_TIMEOUT_SECONDS = "900";
    const token = await repository.create(userId);
    const database = await db();
    const earlier = new Date(Date.now() - 10_000);
    await database
      .update(sessions)
      .set({ lastActivityAt: earlier })
      .where(eq(sessions.token, token));

    const result = await repository.validate(token);

    expect(result).toEqual({ userId, token });
    const [row] = await database.select().from(sessions).where(eq(sessions.token, token));
    expect(row.lastActivityAt.getTime()).toBeGreaterThan(earlier.getTime());
  });
});
