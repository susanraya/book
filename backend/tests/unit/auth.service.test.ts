import { BadRequestException, ConflictException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { AuthService } from "../../src/auth/auth.service";
import { db } from "../../src/db";
import { users } from "../../src/schema";

describe("AuthService.register", () => {
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService();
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
