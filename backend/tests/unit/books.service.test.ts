import { randomUUID } from "node:crypto";

import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { BooksService, MAX_BOOKS_PER_SHELF } from "../../src/books/books.service";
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

async function createShelf(userId: string, name = "Classics"): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database.insert(shelves).values({ id, userId, name, createdAt: new Date() });
  return id;
}

describe("BooksService.list", () => {
  let service: BooksService;

  beforeEach(() => {
    service = new BooksService();
  });

  it("ac025 lists a shelf's books newest-first with title, author and read status", async () => {
    const userId = await createUser();
    const shelfId = await createShelf(userId);

    await service.add(userId, shelfId, { title: "The Hobbit", author: "J.R.R. Tolkien" });
    await service.add(userId, shelfId, { title: "Dune", author: "Frank Herbert" });
    await service.add(userId, shelfId, { title: "Educated", author: "Tara Westover" });

    const result = await service.list(userId, shelfId);

    expect(result.map((book) => book.title)).toEqual(["Educated", "Dune", "The Hobbit"]);
    for (const book of result) {
      expect(book).toHaveProperty("id");
      expect(book).toHaveProperty("author");
      expect(book.read).toBe(false);
    }
  });

  it("ac026 returns an empty list for a shelf with no books", async () => {
    const userId = await createUser();
    const shelfId = await createShelf(userId);

    const result = await service.list(userId, shelfId);

    expect(result).toEqual([]);
  });

  it("ac025 rejects listing a shelf that does not exist", async () => {
    const userId = await createUser();

    await expect(service.list(userId, randomUUID())).rejects.toThrow(NotFoundException);
  });

  it("ac025 rejects listing a shelf owned by another user", async () => {
    const ownerId = await createUser();
    const otherUserId = await createUser();
    const shelfId = await createShelf(ownerId, "Private Picks");

    await expect(service.list(otherUserId, shelfId)).rejects.toThrow(NotFoundException);
  });
});

describe("BooksService.add", () => {
  let service: BooksService;

  beforeEach(() => {
    service = new BooksService();
  });

  it("ac023 adds a book to a non-full owned shelf marked unread", async () => {
    const userId = await createUser();
    const shelfId = await createShelf(userId);

    const result = await service.add(userId, shelfId, { title: "Dune", author: "Frank Herbert" });

    expect(result.id).toBeTruthy();
    expect(result.title).toBe("Dune");
    expect(result.author).toBe("Frank Herbert");
    expect(result.read).toBe(false);

    const database = await db();
    const rows = await database.select().from(books).where(eq(books.shelfId, shelfId));
    expect(rows).toHaveLength(1);
    expect(rows[0].read).toBe(false);
  });

  it("ac023 rejects adding a book when the shelf is full", async () => {
    const userId = await createUser();
    const shelfId = await createShelf(userId, "Overflow");
    for (let i = 0; i < MAX_BOOKS_PER_SHELF; i++) {
      await service.add(userId, shelfId, { title: `Book ${i}`, author: `Author ${i}` });
    }

    await expect(
      service.add(userId, shelfId, { title: "Moby Dick", author: "Herman Melville" }),
    ).rejects.toThrow(ConflictException);

    const database = await db();
    const rows = await database.select().from(books).where(eq(books.shelfId, shelfId));
    expect(rows).toHaveLength(MAX_BOOKS_PER_SHELF);
  });

  it("ac023 rejects adding a book to a shelf that does not exist", async () => {
    const userId = await createUser();

    await expect(
      service.add(userId, randomUUID(), { title: "1984", author: "George Orwell" }),
    ).rejects.toThrow(NotFoundException);
  });

  it("ac023 rejects adding a book to a shelf owned by another user", async () => {
    const ownerId = await createUser();
    const otherUserId = await createUser();
    const shelfId = await createShelf(ownerId, "Private Picks");

    await expect(
      service.add(otherUserId, shelfId, { title: "Brave New World", author: "Aldous Huxley" }),
    ).rejects.toThrow(NotFoundException);
  });

  it("ac024 rejects an add when the title is missing", async () => {
    const userId = await createUser();
    const shelfId = await createShelf(userId);

    await expect(
      service.add(userId, shelfId, { title: "", author: "Frank Herbert" }),
    ).rejects.toThrow(BadRequestException);
  });

  it("ac024 rejects an add when the author is missing", async () => {
    const userId = await createUser();
    const shelfId = await createShelf(userId);

    await expect(service.add(userId, shelfId, { title: "Dune", author: "" })).rejects.toThrow(
      BadRequestException,
    );
  });
});

describe("BooksService.toggle", () => {
  let service: BooksService;

  beforeEach(() => {
    service = new BooksService();
  });

  it("ac027 marks a not-read book as read", async () => {
    const userId = await createUser();
    const shelfId = await createShelf(userId);
    const book = await service.add(userId, shelfId, { title: "Wild", author: "Cheryl Strayed" });
    expect(book.read).toBe(false);

    const result = await service.toggle(userId, book.id, { isRead: true });

    expect(result.read).toBe(true);
    expect(result.id).toBe(book.id);

    const listed = await service.list(userId, shelfId);
    expect(listed[0].read).toBe(true);
  });

  it("ac028 marks a read book as not-read", async () => {
    const userId = await createUser();
    const shelfId = await createShelf(userId);
    const book = await service.add(userId, shelfId, { title: "Educated", author: "Tara Westover" });
    await service.toggle(userId, book.id, { isRead: true });

    const result = await service.toggle(userId, book.id, { isRead: false });

    expect(result.read).toBe(false);

    const listed = await service.list(userId, shelfId);
    expect(listed[0].read).toBe(false);
  });

  it("ac027 rejects toggling a book that does not exist", async () => {
    const userId = await createUser();

    await expect(service.toggle(userId, randomUUID(), { isRead: true })).rejects.toThrow(
      NotFoundException,
    );
  });

  it("ac028 rejects toggling a book owned by another user", async () => {
    const ownerId = await createUser();
    const otherUserId = await createUser();
    const shelfId = await createShelf(ownerId, "Memoirs");
    const book = await service.add(ownerId, shelfId, {
      title: "Educated",
      author: "Tara Westover",
    });

    await expect(service.toggle(otherUserId, book.id, { isRead: false })).rejects.toThrow(
      NotFoundException,
    );

    const listed = await service.list(ownerId, shelfId);
    expect(listed[0].read).toBe(false);
  });
});

describe("BooksService.delete", () => {
  let service: BooksService;

  beforeEach(() => {
    service = new BooksService();
  });

  it("ac029 removes an owned book from its shelf's book list", async () => {
    const userId = await createUser();
    const shelfId = await createShelf(userId);
    const book = await service.add(userId, shelfId, { title: "Dune", author: "Frank Herbert" });

    await service.delete(userId, book.id);

    const listed = await service.list(userId, shelfId);
    expect(listed).toEqual([]);

    const database = await db();
    const rows = await database.select().from(books).where(eq(books.id, book.id));
    expect(rows).toHaveLength(0);
  });

  it("ac029 rejects deleting a book that does not exist", async () => {
    const userId = await createUser();

    await expect(service.delete(userId, randomUUID())).rejects.toThrow(NotFoundException);
  });

  it("ac029 rejects deleting a book owned by another user", async () => {
    const ownerId = await createUser();
    const otherUserId = await createUser();
    const shelfId = await createShelf(ownerId, "Memoirs");
    const book = await service.add(ownerId, shelfId, {
      title: "Educated",
      author: "Tara Westover",
    });

    await expect(service.delete(otherUserId, book.id)).rejects.toThrow(NotFoundException);

    const listed = await service.list(ownerId, shelfId);
    expect(listed).toHaveLength(1);
  });
});
