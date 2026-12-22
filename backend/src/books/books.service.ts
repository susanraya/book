/**
 * Logic for Books.
 */
import { randomUUID } from "node:crypto";

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { desc, eq } from "drizzle-orm";

import { db } from "../db";
import { BOOK_FIELDS_REQUIRED, BOOK_NOT_FOUND, SHELF_FULL, SHELF_NOT_FOUND } from "../errors";
import { books, shelves } from "../schema";

import { AddBookDto, BookDto } from "./dto/add-book.dto";
import { ToggleBookDto } from "./dto/toggle-book.dto";
import { maxBooksPerShelf } from "./shelf-capacity-config";

/** The default shelf capacity, used when `MAX_BOOKS_PER_SHELF` is not set. */
export const MAX_BOOKS_PER_SHELF = 50;

@Injectable()
export class BooksService {
  async list(userId: string, shelfId: string): Promise<BookDto[]> {
    const database = await db();

    const [shelf] = await database.select().from(shelves).where(eq(shelves.id, shelfId));
    if (!shelf || shelf.userId !== userId) {
      throw new NotFoundException({
        code: SHELF_NOT_FOUND.code,
        message: SHELF_NOT_FOUND.message,
      });
    }

    const rows = await database
      .select({
        id: books.id,
        title: books.title,
        author: books.author,
        read: books.read,
      })
      .from(books)
      .where(eq(books.shelfId, shelfId))
      .orderBy(desc(books.createdAt));

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      author: row.author,
      read: row.read,
    }));
  }

  async add(userId: string, shelfId: string, body: AddBookDto): Promise<BookDto> {
    const database = await db();

    const [shelf] = await database.select().from(shelves).where(eq(shelves.id, shelfId));
    if (!shelf || shelf.userId !== userId) {
      throw new NotFoundException({
        code: SHELF_NOT_FOUND.code,
        message: SHELF_NOT_FOUND.message,
      });
    }

    const title = body?.title;
    const author = body?.author;
    if (!title || title.length === 0 || !author || author.length === 0) {
      throw new BadRequestException({
        code: BOOK_FIELDS_REQUIRED.code,
        message: BOOK_FIELDS_REQUIRED.message,
      });
    }

    const existing = await database.select().from(books).where(eq(books.shelfId, shelfId));
    if (existing.length >= maxBooksPerShelf()) {
      throw new ConflictException({
        code: SHELF_FULL.code,
        message: SHELF_FULL.message,
      });
    }

    const [created] = await database
      .insert(books)
      .values({ id: randomUUID(), shelfId, title, author, read: false, createdAt: new Date() })
      .returning({
        id: books.id,
        title: books.title,
        author: books.author,
        read: books.read,
      });

    return { id: created.id, title: created.title, author: created.author, read: created.read };
  }

  async toggle(userId: string, bookId: string, body: ToggleBookDto): Promise<BookDto> {
    const database = await db();

    const [row] = await database
      .select({
        id: books.id,
        title: books.title,
        author: books.author,
        read: books.read,
        shelfUserId: shelves.userId,
      })
      .from(books)
      .innerJoin(shelves, eq(books.shelfId, shelves.id))
      .where(eq(books.id, bookId));

    if (!row || row.shelfUserId !== userId) {
      throw new NotFoundException({
        code: BOOK_NOT_FOUND.code,
        message: BOOK_NOT_FOUND.message,
      });
    }

    const [updated] = await database
      .update(books)
      .set({ read: body.isRead })
      .where(eq(books.id, bookId))
      .returning({
        id: books.id,
        title: books.title,
        author: books.author,
        read: books.read,
      });

    return { id: updated.id, title: updated.title, author: updated.author, read: updated.read };
  }

  async delete(userId: string, bookId: string): Promise<void> {
    const database = await db();

    const [row] = await database
      .select({
        id: books.id,
        shelfUserId: shelves.userId,
      })
      .from(books)
      .innerJoin(shelves, eq(books.shelfId, shelves.id))
      .where(eq(books.id, bookId));

    if (!row || row.shelfUserId !== userId) {
      throw new NotFoundException({
        code: BOOK_NOT_FOUND.code,
        message: BOOK_NOT_FOUND.message,
      });
    }

    await database.delete(books).where(eq(books.id, bookId));
  }
}
