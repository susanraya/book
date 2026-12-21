/**
 * Drizzle tables.
 *
 * `db()` creates every table exported from this module the first time it connects.
 */
import { pgTable, text, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});
