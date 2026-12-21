/**
 * Logic for Shelves.
 */
import { randomUUID } from "node:crypto";

import { BadRequestException, ConflictException, Injectable } from "@nestjs/common";
import { and, eq } from "drizzle-orm";

import { db } from "../db";
import { SHELF_NAME_REQUIRED, SHELF_NAME_TAKEN, SHELF_NAME_TOO_LONG } from "../errors";
import { shelves } from "../schema";

import { CreateShelfDto, ShelfDto } from "./dto/create-shelf.dto";

const MAX_NAME_LENGTH = 100;

@Injectable()
export class ShelvesService {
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
}
