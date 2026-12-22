/**
 * The configured maximum number of books a shelf may hold.
 *
 * A single global, server-side setting (not per-user or per-shelf): read fresh on every
 * call (never cached) so a test can set `MAX_BOOKS_PER_SHELF` to a small value before it
 * starts the app and observe the limit without creating many books.
 */
const DEFAULT_MAX_BOOKS_PER_SHELF = 50;

export function maxBooksPerShelf(): number {
  const raw = process.env.MAX_BOOKS_PER_SHELF;
  const value = raw ? Number(raw) : DEFAULT_MAX_BOOKS_PER_SHELF;
  if (!Number.isFinite(value) || value <= 0) {
    return DEFAULT_MAX_BOOKS_PER_SHELF;
  }
  return Math.floor(value);
}
