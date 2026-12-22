import { afterEach, describe, expect, it } from "vitest";

import { maxBooksPerShelf } from "../../src/books/shelf-capacity-config";

describe("maxBooksPerShelf", () => {
  const original = process.env.MAX_BOOKS_PER_SHELF;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.MAX_BOOKS_PER_SHELF;
    } else {
      process.env.MAX_BOOKS_PER_SHELF = original;
    }
  });

  it("ac021 defaults to 50 when unset", () => {
    delete process.env.MAX_BOOKS_PER_SHELF;
    expect(maxBooksPerShelf()).toBe(50);
  });

  it("ac022 reads the global server-side setting uniformly", () => {
    process.env.MAX_BOOKS_PER_SHELF = "2";
    expect(maxBooksPerShelf()).toBe(2);
  });

  it("ac022 falls back to the default for an invalid value", () => {
    process.env.MAX_BOOKS_PER_SHELF = "not-a-number";
    expect(maxBooksPerShelf()).toBe(50);

    process.env.MAX_BOOKS_PER_SHELF = "0";
    expect(maxBooksPerShelf()).toBe(50);

    process.env.MAX_BOOKS_PER_SHELF = "-5";
    expect(maxBooksPerShelf()).toBe(50);
  });
});
