/**
 * Logic for Shelves.
 */
import { randomUUID } from "node:crypto";

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, eq, ne } from "drizzle-orm";

import { db } from "../db";
import {
  SHELF_NAME_REQUIRED,
  SHELF_NAME_TAKEN,
  SHELF_NAME_TOO_LONG,
  SHELF_NOT_FOUND,
} from "../errors";
import { books, shelves } from "../schema";

import { CreateShelfDto, ShelfDto } from "./dto/create-shelf.dto";

const MAX_NAME_LENGTH = 100;

@Injectable()
export class ShelvesService {
  async list(userId: string): Promise<ShelfDto[]> {
    const database = await db();
    const rows = await database
      .select({ id: shelves.id, name: shelves.name, createdAt: shelves.createdAt })
      .from(shelves)
      .where(eq(shelves.userId, userId))
      .orderBy(shelves.createdAt);

    return rows.map((row) => ({ id: row.id, name: row.name }));
  }

  async create(userId: string, body: CreateShelfDto): Promise<ShelfDto> {
    const name = body?.name;
    if (!name || name.length === 0) {
      throw new BadRequestException({
        code: SHELF_NAME_REQUIRED.code,
        message: SHELF_NAME_REQUIRED.message,
      });
    }
    if (name.length > MAX_NAME_LENGTH) {
      throw new BadRequestException({
        code: SHELF_NAME_TOO_LONG.code,
        message: SHELF_NAME_TOO_LONG.message,
      });
    }

    const database = await db();
    const existing = await database
      .select()
      .from(shelves)
      .where(and(eq(shelves.userId, userId), eq(shelves.name, name)));
    if (existing.length > 0) {
      throw new ConflictException({
        code: SHELF_NAME_TAKEN.code,
        message: SHELF_NAME_TAKEN.message,
      });
    }

    const [created] = await database
      .insert(shelves)
      .values({ id: randomUUID(), userId, name, createdAt: new Date() })
      .returning({ id: shelves.id, name: shelves.name });

    return { id: created.id, name: created.name };
  }

  async rename(userId: string, shelfId: string, body: CreateShelfDto): Promise<ShelfDto> {
    const name = body?.name;
    if (!name || name.length === 0) {
      throw new BadRequestException({
        code: SHELF_NAME_REQUIRED.code,
        message: SHELF_NAME_REQUIRED.message,
      });
    }
    if (name.length > MAX_NAME_LENGTH) {
      throw new BadRequestException({
        code: SHELF_NAME_TOO_LONG.code,
        message: SHELF_NAME_TOO_LONG.message,
      });
    }

    const database = await db();
    const [existingShelf] = await database
      .select()
      .from(shelves)
      .where(and(eq(shelves.id, shelfId), eq(shelves.userId, userId)));
    if (!existingShelf) {
      throw new NotFoundException({
        code: SHELF_NOT_FOUND.code,
        message: SHELF_NOT_FOUND.message,
      });
    }

    const conflicting = await database
      .select()
      .from(shelves)
      .where(and(eq(shelves.userId, userId), eq(shelves.name, name), ne(shelves.id, shelfId)));
    if (conflicting.length > 0) {
      throw new ConflictException({
        code: SHELF_NAME_TAKEN.code,
        message: SHELF_NAME_TAKEN.message,
      });
    }

    const [updated] = await database
      .update(shelves)
      .set({ name })
      .where(eq(shelves.id, shelfId))
      .returning({ id: shelves.id, name: shelves.name });

    return { id: updated.id, name: updated.name };
  }

  async remove(userId: string, shelfId: string): Promise<void> {
    const database = await db();
    const [existingShelf] = await database
      .select()
      .from(shelves)
      .where(and(eq(shelves.id, shelfId), eq(shelves.userId, userId)));
    if (!existingShelf) {
      throw new NotFoundException({
        code: SHELF_NOT_FOUND.code,
        message: SHELF_NOT_FOUND.message,
      });
    }

    await database.delete(books).where(eq(books.shelfId, shelfId));
    await database.delete(shelves).where(eq(shelves.id, shelfId));
  }
}
