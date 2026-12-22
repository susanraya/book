import { randomUUID } from "node:crypto";

import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { ShelvesService } from "../../src/shelves/shelves.service";
import { db } from "../../src/db";
import { shelves, users } from "../../src/schema";

async function createUser(): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database.insert(users).values({
    id,
    email: `user.${randomUUID()}@example.com`,
    passwordHash: "hash",
  });
  return id;
}

describe("ShelvesService.rename", () => {
  let service: ShelvesService;

  beforeEach(() => {
    service = new ShelvesService();
  });

  it("ac016 renames a shelf to a new unique name", async () => {
    const userId = await createUser();
    const shelf = await service.create(userId, { name: "Mystery" });

    const result = await service.rename(userId, shelf.id, { name: "Classics" });

    expect(result.id).toBe(shelf.id);
    expect(result.name).toBe("Classics");

    const database = await db();
    const rows = await database.select().from(shelves).where(eq(shelves.id, shelf.id));
    expect(rows[0].name).toBe("Classics");
  });

  it("ac016 returns not found when the shelf does not belong to the user", async () => {
    const owner = await createUser();
    const other = await createUser();
    const shelf = await service.create(owner, { name: "Fiction" });

    await expect(service.rename(other, shelf.id, { name: "My Fiction Shelf" })).rejects.toThrow(
      NotFoundException,
    );

    const database = await db();
    const rows = await database.select().from(shelves).where(eq(shelves.id, shelf.id));
    expect(rows[0].name).toBe("Fiction");
  });

  it("ac016 returns not found for an unknown shelf id", async () => {
    const userId = await createUser();

    await expect(service.rename(userId, randomUUID(), { name: "Anything" })).rejects.toThrow(
      NotFoundException,
    );
  });

  it("ac017 rejects a name that matches another of the user's shelves", async () => {
    const userId = await createUser();
    const mystery = await service.create(userId, { name: "Mystery" });
    await service.create(userId, { name: "Thriller" });

    await expect(service.rename(userId, mystery.id, { name: "Thriller" })).rejects.toThrow(
      ConflictException,
    );

    const database = await db();
    const rows = await database.select().from(shelves).where(eq(shelves.id, mystery.id));
    expect(rows[0].name).toBe("Mystery");
  });

  it("ac016 allows renaming a shelf to the name it already has", async () => {
    const userId = await createUser();
    const shelf = await service.create(userId, { name: "Mystery" });

    const result = await service.rename(userId, shelf.id, { name: "Mystery" });

    expect(result.name).toBe("Mystery");
  });

  it("ac018 rejects an empty name", async () => {
    const userId = await createUser();
    const shelf = await service.create(userId, { name: "Mystery" });

    await expect(service.rename(userId, shelf.id, { name: "" })).rejects.toThrow(
      BadRequestException,
    );
  });

  it("ac018 rejects a name longer than 100 characters", async () => {
    const userId = await createUser();
    const shelf = await service.create(userId, { name: "Mystery" });
    const longName = "a".repeat(101);

    await expect(service.rename(userId, shelf.id, { name: longName })).rejects.toThrow(
      BadRequestException,
    );
  });

  it("ac016 accepts a name exactly 100 characters long", async () => {
    const userId = await createUser();
    const shelf = await service.create(userId, { name: "Mystery" });
    const name = "a".repeat(100);

    const result = await service.rename(userId, shelf.id, { name });

    expect(result.name).toBe(name);
  });
});
