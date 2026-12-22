import { randomUUID } from "node:crypto";

import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { ShelvesService } from "../../src/shelves/shelves.service";
import { db } from "../../src/db";
import { books, shelves, users } from "../../src/schema";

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

describe("ShelvesService.list", () => {
  let service: ShelvesService;

  beforeEach(() => {
    service = new ShelvesService();
  });

  it("ac011 lists only the signed-in user's own shelves", async () => {
    const userA = await createUser();
    const userB = await createUser();
    await service.create(userA, { name: "Fiction" });
    await service.create(userB, { name: "Nonfiction" });

    const result = await service.list(userA);

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Fiction");
  });

  it("ac012 returns an empty list for a user with no shelves", async () => {
    const userId = await createUser();

    const result = await service.list(userId);

    expect(result).toEqual([]);
  });
});

describe("ShelvesService.create", () => {
  let service: ShelvesService;

  beforeEach(() => {
    service = new ShelvesService();
  });

  it("ac013 creates a shelf with a valid unique name", async () => {
    const userId = await createUser();

    const result = await service.create(userId, { name: "Mystery" });

    expect(result.id).toBeTruthy();
    expect(result.name).toBe("Mystery");

    const database = await db();
    const rows = await database.select().from(shelves).where(eq(shelves.userId, userId));
    expect(rows).toHaveLength(1);
    expect(rows[0].name).toBe("Mystery");
  });

  it("ac014 rejects a name already used by the same user", async () => {
    const userId = await createUser();
    await service.create(userId, { name: "Mystery" });

    await expect(service.create(userId, { name: "Mystery" })).rejects.toThrow(ConflictException);

    const database = await db();
    const rows = await database.select().from(shelves).where(eq(shelves.userId, userId));
    expect(rows).toHaveLength(1);
  });

  it("ac014 allows two different users to each have a shelf with the same name", async () => {
    const userA = await createUser();
    const userB = await createUser();
    await service.create(userA, { name: "Mystery" });

    const result = await service.create(userB, { name: "Mystery" });

    expect(result.name).toBe("Mystery");
  });

  it("ac015 rejects an empty name", async () => {
    const userId = await createUser();

    await expect(service.create(userId, { name: "" })).rejects.toThrow(BadRequestException);
  });

  it("ac015 rejects a name longer than 100 characters", async () => {
    const userId = await createUser();
    const longName = "A".repeat(101);

    await expect(service.create(userId, { name: longName })).rejects.toThrow(BadRequestException);
  });

  it("ac013 accepts a name exactly 100 characters long", async () => {
    const userId = await createUser();
    const name = "A".repeat(100);

    const result = await service.create(userId, { name });

    expect(result.name).toBe(name);
  });
});

describe("ShelvesService.remove", () => {
  let service: ShelvesService;

  beforeEach(() => {
    service = new ShelvesService();
  });

  it("ac019 deletes a shelf and all its books", async () => {
    const userId = await createUser();
    const shelf = await service.create(userId, { name: "Fiction" });
    const database = await db();
    await database.insert(books).values([
      {
        id: "11111111-1111-1111-1111-111111111111",
        shelfId: shelf.id,
        title: "Book One",
        author: "Author One",
        read: false,
        createdAt: new Date(),
      },
      {
        id: "22222222-2222-2222-2222-222222222222",
        shelfId: shelf.id,
        title: "Book Two",
        author: "Author Two",
        read: false,
        createdAt: new Date(),
      },
    ]);

    await service.remove(userId, shelf.id);

    const remainingShelves = await database.select().from(shelves).where(eq(shelves.id, shelf.id));
    expect(remainingShelves).toHaveLength(0);
    const remainingBooks = await database.select().from(books).where(eq(books.shelfId, shelf.id));
    expect(remainingBooks).toHaveLength(0);
  });

  it("ac020 no longer lists the deleted shelf afterwards", async () => {
    const userId = await createUser();
    const shelf = await service.create(userId, { name: "Fiction" });

    await service.remove(userId, shelf.id);

    const result = await service.list(userId);
    expect(result).toEqual([]);
  });

  it("tc032 rejects deleting a shelf that does not exist", async () => {
    const userId = await createUser();

    await expect(service.remove(userId, "00000000-0000-0000-0000-000000000000")).rejects.toThrow(
      NotFoundException,
    );
  });

  it("ac019 rejects deleting a shelf owned by another user", async () => {
    const userA = await createUser();
    const userB = await createUser();
    const shelf = await service.create(userA, { name: "Fiction" });

    await expect(service.remove(userB, shelf.id)).rejects.toThrow(NotFoundException);

    const database = await db();
    const remainingShelves = await database.select().from(shelves).where(eq(shelves.id, shelf.id));
    expect(remainingShelves).toHaveLength(1);
  });
});
