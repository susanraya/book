import { BadRequestException, ConflictException, UnauthorizedException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { AuthService } from "../../src/auth/auth.service";
import { SessionsRepository } from "../../src/auth/sessions.repository";
import { db } from "../../src/db";
import { sessions, users } from "../../src/schema";

describe("AuthService.register", () => {
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService(new SessionsRepository());
  });

  it("ac001 creates an account with the email as its unique login identifier and a hashed password", async () => {
    const result = await service.register({
      email: "alice.new@example.com",
      password: "P@ssw0rd123",
    });

    expect(result.email).toBe("alice.new@example.com");
    expect(result.id).toBeTruthy();

    const database = await db();
    const [row] = await database
      .select()
      .from(users)
      .where(eq(users.email, "alice.new@example.com"));
    expect(row).toBeDefined();
    expect(row.passwordHash).not.toBe("P@ssw0rd123");
    expect(row.passwordHash.length).toBeGreaterThan(20);
  });

  it("ac002 rejects an email that is already registered and creates no duplicate account", async () => {
    await service.register({ email: "carol@example.com", password: "Pass1234" });

    await expect(
      service.register({ email: "carol@example.com", password: "Pass5678" }),
    ).rejects.toThrow(ConflictException);

    const database = await db();
    const rows = await database.select().from(users).where(eq(users.email, "carol@example.com"));
    expect(rows).toHaveLength(1);
  });

  it("ac003 rejects registration when the email is missing", async () => {
    await expect(service.register({ email: "", password: "Pass1234" })).rejects.toThrow(
      BadRequestException,
    );
  });

  it("ac003 rejects registration when the password is missing", async () => {
    await expect(service.register({ email: "erin@example.com", password: "" })).rejects.toThrow(
      BadRequestException,
    );
  });
});

describe("AuthService.signIn", () => {
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService(new SessionsRepository());
  });

  it("ac004 signs in with correct email and password and issues a usable session token", async () => {
    const pw = randomUUID();
    await service.register({ email: "maria.lopez@example.com", password: pw });

    const result = await service.signIn({ email: "maria.lopez@example.com", password: pw });

    expect(result.sessionToken).toBeTruthy();

    const database = await db();
    const [row] = await database
      .select()
      .from(sessions)
      .where(eq(sessions.token, result.sessionToken));
    expect(row).toBeDefined();
  });

  it("ac005 rejects a wrong password with a generic message", async () => {
    const pw = randomUUID();
    await service.register({ email: "dana@example.com", password: pw });

    await expect(
      service.signIn({ email: "dana@example.com", password: randomUUID() }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it("ac005 rejects an email with no account with the same generic message as a wrong password", async () => {
    const pw = randomUUID();
    await service.register({ email: "frank@example.com", password: pw });

    let wrongPasswordMessage: unknown;
    try {
      await service.signIn({ email: "frank@example.com", password: randomUUID() });
    } catch (error) {
      wrongPasswordMessage = (error as { getResponse: () => unknown }).getResponse();
    }

    let noAccountMessage: unknown;
    try {
      await service.signIn({ email: "nonexistent.user@example.com", password: randomUUID() });
    } catch (error) {
      noAccountMessage = (error as { getResponse: () => unknown }).getResponse();
    }

    expect(noAccountMessage).toEqual(wrongPasswordMessage);
  });

  it("ac005 rejects sign-in when a field is missing", async () => {
    await expect(service.signIn({ email: "", password: "" })).rejects.toThrow(
      UnauthorizedException,
    );
  });
});

describe("AuthService.signOut", () => {
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService(new SessionsRepository());
  });

  it("ac006 revokes the session so its token can no longer be used", async () => {
    const pw = randomUUID();
    await service.register({ email: "nina@example.com", password: pw });
    const { sessionToken } = await service.signIn({ email: "nina@example.com", password: pw });

    await service.signOut(sessionToken);

    const database = await db();
    const [row] = await database.select().from(sessions).where(eq(sessions.token, sessionToken));
    expect(row).toBeUndefined();
  });
});
