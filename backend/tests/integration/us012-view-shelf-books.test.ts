import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";
import { MAX_BOOKS_PER_SHELF } from "../../src/books/books.service";

describe("US-012 view a shelf's books newest-first", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-031 deleting a shelf removes the shelf and all its books", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "nina.tc031@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nina.tc031@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Mystery Reads" });

    expect(createShelfResponse.status).toBe(201);
    expect(createShelfResponse.body).toHaveProperty("id");
    expect(createShelfResponse.body).toHaveProperty("name", "Mystery Reads");

    const shelfId = createShelfResponse.body.id;

    const firstBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Gone Girl", author: "Gillian Flynn" });

    expect(firstBookResponse.status).toBe(201);
    expect(firstBookResponse.body).toHaveProperty("read", false);

    const secondBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Sharp Objects", author: "Gillian Flynn" });

    expect(secondBookResponse.status).toBe(201);

    const deleteShelfResponse = await request(app.getHttpServer())
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`);

    expect(deleteShelfResponse.status).toBe(204);

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(200);
    const shelfNames = shelvesResponse.body.map((shelf: { name: string }) => shelf.name);
    expect(shelfNames).not.toContain("Mystery Reads");

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(booksResponse.status).toBe(404);
  });

  it("TC-033 a user cannot delete a shelf owned by another user", async () => {
    const owenPw = randomUUID();
    const priyaPw = randomUUID();

    const owenRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "owen.shelf@example.com", password: owenPw });

    expect(owenRegisterResponse.status).toBe(201);

    const owenSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "owen.shelf@example.com", password: owenPw });

    expect(owenSignInResponse.status).toBe(200);
    expect(owenSignInResponse.body).toHaveProperty("token");

    const owenTok = owenSignInResponse.body.token;

    const priyaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "priya.shelf@example.com", password: priyaPw });

    expect(priyaRegisterResponse.status).toBe(201);

    const priyaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "priya.shelf@example.com", password: priyaPw });

    expect(priyaSignInResponse.status).toBe(200);
    expect(priyaSignInResponse.body).toHaveProperty("token");

    const priyaTok = priyaSignInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${owenTok}`)
      .send({ name: "Classics" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${owenTok}`)
      .send({ title: "Pride and Prejudice", author: "Jane Austen" });

    expect(addBookResponse.status).toBe(201);

    const deleteResponse = await request(app.getHttpServer())
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${priyaTok}`);

    expect(deleteResponse.status).toBe(404);

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${owenTok}`);

    expect(booksResponse.status).toBe(200);
    const titles = booksResponse.body.map((book: { title: string }) => book.title);
    expect(titles).toContain("Pride and Prejudice");
  });

  it("TC-035 deleted shelf and its books stay gone in a later session", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "nina.tc035@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nina.tc035@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Cooking" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Salt Fat Acid Heat", author: "Samin Nosrat" });

    expect(addBookResponse.status).toBe(201);

    const deleteShelfResponse = await request(app.getHttpServer())
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`);

    expect(deleteShelfResponse.status).toBe(204);

    const signOutResponse = await request(app.getHttpServer())
      .post("/auth/sign-out")
      .set("Authorization", `Bearer ${tok}`);

    expect(signOutResponse.status).toBe(204);

    const newSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nina.tc035@example.com", password: pw });

    expect(newSignInResponse.status).toBe(200);
    expect(newSignInResponse.body).toHaveProperty("token");

    const newTok = newSignInResponse.body.token;

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${newTok}`);

    expect(shelvesResponse.status).toBe(200);
    const shelfNames = shelvesResponse.body.map((shelf: { name: string }) => shelf.name);
    expect(shelfNames).not.toContain("Cooking");

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${newTok}`);

    expect(booksResponse.status).toBe(404);
  });

  it("TC-044 add book blocked when shelf already holds the default maximum of 50 books", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "nora.books@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nora.books@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "TBR" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    for (let i = 1; i <= MAX_BOOKS_PER_SHELF; i += 1) {
      const seedResponse = await request(app.getHttpServer())
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Book-${i}`, author: `Author-${i}` });

      expect(seedResponse.status).toBe(201);
    }

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The 51st Book", author: "Author Extra" });

    expect(addBookResponse.status).toBe(409);
    expect(addBookResponse.body).not.toHaveProperty("id");

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(booksResponse.status).toBe(200);
    expect(booksResponse.body).toHaveLength(MAX_BOOKS_PER_SHELF);
    const titles = booksResponse.body.map((book: { title: string }) => book.title);
    expect(titles).not.toContain("The 51st Book");
  });

  it("TC-045 book can still be added when shelf holds one below capacity", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "nora.books2@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nora.books2@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Backlog" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    for (let i = 1; i <= MAX_BOOKS_PER_SHELF - 1; i += 1) {
      const seedResponse = await request(app.getHttpServer())
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Book-${i}`, author: `Author-${i}` });

      expect(seedResponse.status).toBe(201);
    }

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: `Book-${MAX_BOOKS_PER_SHELF}`, author: `Author-${MAX_BOOKS_PER_SHELF}` });

    expect(addBookResponse.status).toBe(201);
    expect(addBookResponse.body).toHaveProperty("read", false);

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(booksResponse.status).toBe(200);
    expect(booksResponse.body).toHaveLength(MAX_BOOKS_PER_SHELF);
    const titles = booksResponse.body.map((book: { title: string }) => book.title);
    expect(titles).toContain(`Book-${MAX_BOOKS_PER_SHELF}`);
  });

  it("TC-077 books listed newest-first with title, author and read status", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "quinn.reader@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "quinn.reader@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "New Reads" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const hobbitResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });

    expect(hobbitResponse.status).toBe(201);
    expect(hobbitResponse.body).toHaveProperty("read", false);

    const duneResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });

    expect(duneResponse.status).toBe(201);
    expect(duneResponse.body).toHaveProperty("read", false);

    const educatedResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Educated", author: "Tara Westover" });

    expect(educatedResponse.status).toBe(201);
    expect(educatedResponse.body).toHaveProperty("read", false);

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(booksResponse.status).toBe(200);
    expect(booksResponse.body).toHaveLength(3);
    expect(booksResponse.body[0]).toMatchObject({
      title: "Educated",
      author: "Tara Westover",
      read: false,
    });
    expect(booksResponse.body[1]).toMatchObject({
      title: "Dune",
      author: "Frank Herbert",
      read: false,
    });
    expect(booksResponse.body[2]).toMatchObject({
      title: "The Hobbit",
      author: "J.R.R. Tolkien",
      read: false,
    });
  });

  it("TC-078 viewing a shelf that does not exist", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "quinn.reader.tc078@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "quinn.reader.tc078@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const missingShelfId = randomUUID();

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${missingShelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(booksResponse.status).toBe(404);
  });

  it("TC-079 viewing another user's shelf is blocked", async () => {
    const quinnPw = randomUUID();
    const raePw = randomUUID();

    const raeRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "rae.reader@example.com", password: raePw });

    expect(raeRegisterResponse.status).toBe(201);

    const raeSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "rae.reader@example.com", password: raePw });

    expect(raeSignInResponse.status).toBe(200);
    expect(raeSignInResponse.body).toHaveProperty("token");

    const raeTok = raeSignInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${raeTok}`)
      .send({ name: "Secrets" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const quinnRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "quinn.reader.tc079@example.com", password: quinnPw });

    expect(quinnRegisterResponse.status).toBe(201);

    const quinnSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "quinn.reader.tc079@example.com", password: quinnPw });

    expect(quinnSignInResponse.status).toBe(200);
    expect(quinnSignInResponse.body).toHaveProperty("token");

    const quinnTok = quinnSignInResponse.body.token;

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${quinnTok}`);

    expect(booksResponse.status).toBe(404);
  });

  it("TC-082 listing an empty shelf's books returns an empty list", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "quinn.reader.tc082@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "quinn.reader.tc082@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Empty Shelf" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(booksResponse.status).toBe(200);
    expect(booksResponse.body).toEqual([]);
  });

  it("TC-070 toggle a not-read book to read", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "dana.reader@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "dana.reader@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });

    expect(addBookResponse.status).toBe(201);
    expect(addBookResponse.body).toHaveProperty("read", false);

    const bookId = addBookResponse.body.id;

    const toggleResponse = await request(app.getHttpServer())
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: true });

    expect(toggleResponse.status).toBe(200);
    expect(toggleResponse.body).toHaveProperty("id", bookId);
    expect(toggleResponse.body).toHaveProperty("read", true);

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(booksResponse.status).toBe(200);
    const book = booksResponse.body.find((b: { id: string }) => b.id === bookId);
    expect(book).toMatchObject({ id: bookId, read: true });
  });

  it("TC-074 toggle a read book to not-read", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "dana.reader.tc074@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "dana.reader.tc074@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });

    expect(addBookResponse.status).toBe(201);

    const bookId = addBookResponse.body.id;

    const markReadResponse = await request(app.getHttpServer())
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: true });

    expect(markReadResponse.status).toBe(200);
    expect(markReadResponse.body).toHaveProperty("read", true);

    const toggleResponse = await request(app.getHttpServer())
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: false });

    expect(toggleResponse.status).toBe(200);
    expect(toggleResponse.body).toHaveProperty("id", bookId);
    expect(toggleResponse.body).toHaveProperty("read", false);

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(booksResponse.status).toBe(200);
    const book = booksResponse.body.find((b: { id: string }) => b.id === bookId);
    expect(book).toMatchObject({ id: bookId, read: false });
  });

  it("TC-066 owner deletes a book from their shelf", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "owen.books@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "owen.books@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Reading List" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });

    expect(addBookResponse.status).toBe(201);

    const bookId = addBookResponse.body.id;

    const deleteResponse = await request(app.getHttpServer())
      .delete(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`);

    expect(deleteResponse.status).toBe(204);

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(booksResponse.status).toBe(200);
    const titles = booksResponse.body.map((book: { title: string }) => book.title);
    expect(titles).not.toContain("The Hobbit");
  });

  it("TC-068 deleting another user's book is rejected", async () => {
    const priyaPw = randomUUID();
    const ninaPw = randomUUID();

    const priyaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "priya.books@example.com", password: priyaPw });

    expect(priyaRegisterResponse.status).toBe(201);

    const priyaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "priya.books@example.com", password: priyaPw });

    expect(priyaSignInResponse.status).toBe(200);
    expect(priyaSignInResponse.body).toHaveProperty("token");

    const priyaTok = priyaSignInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${priyaTok}`)
      .send({ name: "Mysteries" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${priyaTok}`)
      .send({ title: "Gone Girl", author: "Gillian Flynn" });

    expect(addBookResponse.status).toBe(201);

    const bookId = addBookResponse.body.id;

    const ninaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "nina.books@example.com", password: ninaPw });

    expect(ninaRegisterResponse.status).toBe(201);

    const ninaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nina.books@example.com", password: ninaPw });

    expect(ninaSignInResponse.status).toBe(200);
    expect(ninaSignInResponse.body).toHaveProperty("token");

    const ninaTok = ninaSignInResponse.body.token;

    const deleteResponse = await request(app.getHttpServer())
      .delete(`/books/${bookId}`)
      .set("Authorization", `Bearer ${ninaTok}`);

    expect(deleteResponse.status).toBe(404);

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${priyaTok}`);

    expect(booksResponse.status).toBe(200);
    const titles = booksResponse.body.map((book: { title: string }) => book.title);
    expect(titles).toContain("Gone Girl");
  });
});
