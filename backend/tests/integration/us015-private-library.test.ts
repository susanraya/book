import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-015 access only my own shelves and books", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-093 viewing another user's shelf's books returns not found", async () => {
    const raePw = randomUUID();
    const quinnPw = randomUUID();

    const raeRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "rae.reader.tc093@example.com", password: raePw });

    expect(raeRegisterResponse.status).toBe(201);

    const raeSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "rae.reader.tc093@example.com", password: raePw });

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
      .send({ email: "quinn.reader.tc093@example.com", password: quinnPw });

    expect(quinnRegisterResponse.status).toBe(201);

    const quinnSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "quinn.reader.tc093@example.com", password: quinnPw });

    expect(quinnSignInResponse.status).toBe(200);
    expect(quinnSignInResponse.body).toHaveProperty("token");

    const quinnTok = quinnSignInResponse.body.token;

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${quinnTok}`);

    expect(booksResponse.status).toBe(404);
    expect(booksResponse.body).not.toHaveProperty("name");
    expect(Array.isArray(booksResponse.body)).toBe(false);
  });

  it("TC-094 renaming another user's shelf returns not found", async () => {
    const luisPw = randomUUID();
    const anaPw = randomUUID();

    const luisRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "luis.tc094@example.com", password: luisPw });

    expect(luisRegisterResponse.status).toBe(201);

    const luisSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "luis.tc094@example.com", password: luisPw });

    expect(luisSignInResponse.status).toBe(200);
    expect(luisSignInResponse.body).toHaveProperty("token");

    const luisTok = luisSignInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${luisTok}`)
      .send({ name: "Fiction" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${luisTok}`)
      .send({ title: "1984", author: "George Orwell" });

    expect(addBookResponse.status).toBe(201);

    const anaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "ana.tc094@example.com", password: anaPw });

    expect(anaRegisterResponse.status).toBe(201);

    const anaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "ana.tc094@example.com", password: anaPw });

    expect(anaSignInResponse.status).toBe(200);
    expect(anaSignInResponse.body).toHaveProperty("token");

    const anaTok = anaSignInResponse.body.token;

    const renameResponse = await request(app.getHttpServer())
      .patch(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${anaTok}`)
      .send({ name: "My Fiction Shelf" });

    expect(renameResponse.status).toBe(404);

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${luisTok}`);

    expect(shelvesResponse.status).toBe(200);
    const shelf = shelvesResponse.body.find((s: { id: string }) => s.id === shelfId);
    expect(shelf).toMatchObject({ id: shelfId, name: "Fiction" });
  });

  it("TC-095 deleting another user's shelf returns not found", async () => {
    const benPw = randomUUID();
    const carlaPw = randomUUID();

    const benRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "ben.shelf.tc095@example.com", password: benPw });

    expect(benRegisterResponse.status).toBe(201);

    const benSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "ben.shelf.tc095@example.com", password: benPw });

    expect(benSignInResponse.status).toBe(200);
    expect(benSignInResponse.body).toHaveProperty("token");

    const benTok = benSignInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${benTok}`)
      .send({ name: "Poetry" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${benTok}`)
      .send({ title: "Leaves of Grass", author: "Walt Whitman" });

    expect(addBookResponse.status).toBe(201);

    const carlaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "carla.shelf.tc095@example.com", password: carlaPw });

    expect(carlaRegisterResponse.status).toBe(201);

    const carlaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "carla.shelf.tc095@example.com", password: carlaPw });

    expect(carlaSignInResponse.status).toBe(200);
    expect(carlaSignInResponse.body).toHaveProperty("token");

    const carlaTok = carlaSignInResponse.body.token;

    const deleteResponse = await request(app.getHttpServer())
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${carlaTok}`);

    expect(deleteResponse.status).toBe(404);

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${benTok}`);

    expect(shelvesResponse.status).toBe(200);
    const shelf = shelvesResponse.body.find((s: { id: string }) => s.id === shelfId);
    expect(shelf).toMatchObject({ id: shelfId, name: "Poetry" });

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${benTok}`);

    expect(booksResponse.status).toBe(200);
    const titles = booksResponse.body.map((book: { title: string }) => book.title);
    expect(titles).toContain("Leaves of Grass");
  });

  it("TC-096 adding a book to another user's shelf returns not found", async () => {
    const ninaPw = randomUUID();
    const owenPw = randomUUID();

    const ninaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "nina.reader.tc096@example.com", password: ninaPw });

    expect(ninaRegisterResponse.status).toBe(201);

    const ninaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nina.reader.tc096@example.com", password: ninaPw });

    expect(ninaSignInResponse.status).toBe(200);
    expect(ninaSignInResponse.body).toHaveProperty("token");

    const ninaTok = ninaSignInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${ninaTok}`)
      .send({ name: "Private Picks" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const owenRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "owen.reader.tc096@example.com", password: owenPw });

    expect(owenRegisterResponse.status).toBe(201);

    const owenSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "owen.reader.tc096@example.com", password: owenPw });

    expect(owenSignInResponse.status).toBe(200);
    expect(owenSignInResponse.body).toHaveProperty("token");

    const owenTok = owenSignInResponse.body.token;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${owenTok}`)
      .send({ title: "Brave New World", author: "Aldous Huxley" });

    expect(addBookResponse.status).toBe(404);

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${ninaTok}`);

    expect(booksResponse.status).toBe(200);
    const titles = booksResponse.body.map((book: { title: string }) => book.title);
    expect(titles).not.toContain("Brave New World");
  });

  it("TC-098 viewing another user's book through its shelf returns not found", async () => {
    const priyaPw = randomUUID();
    const ninaPw = randomUUID();

    const priyaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "priya.books.tc098@example.com", password: priyaPw });

    expect(priyaRegisterResponse.status).toBe(201);

    const priyaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "priya.books.tc098@example.com", password: priyaPw });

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

    const ninaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "nina.books.tc098@example.com", password: ninaPw });

    expect(ninaRegisterResponse.status).toBe(201);

    const ninaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nina.books.tc098@example.com", password: ninaPw });

    expect(ninaSignInResponse.status).toBe(200);
    expect(ninaSignInResponse.body).toHaveProperty("token");

    const ninaTok = ninaSignInResponse.body.token;

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${ninaTok}`);

    expect(booksResponse.status).toBe(404);
    expect(JSON.stringify(booksResponse.body)).not.toContain("Gone Girl");
  });

  it("TC-099 marking another user's book as read returns not found", async () => {
    const eliPw = randomUUID();
    const danaPw = randomUUID();

    const eliRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "eli.reader.tc099@example.com", password: eliPw });

    expect(eliRegisterResponse.status).toBe(201);

    const eliSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "eli.reader.tc099@example.com", password: eliPw });

    expect(eliSignInResponse.status).toBe(200);
    expect(eliSignInResponse.body).toHaveProperty("token");

    const eliTok = eliSignInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${eliTok}`)
      .send({ name: "Memoirs" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${eliTok}`)
      .send({ title: "Wild", author: "Cheryl Strayed" });

    expect(addBookResponse.status).toBe(201);
    expect(addBookResponse.body).toHaveProperty("read", false);

    const bookId = addBookResponse.body.id;

    const danaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "dana.reader.tc099@example.com", password: danaPw });

    expect(danaRegisterResponse.status).toBe(201);

    const danaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "dana.reader.tc099@example.com", password: danaPw });

    expect(danaSignInResponse.status).toBe(200);
    expect(danaSignInResponse.body).toHaveProperty("token");

    const danaTok = danaSignInResponse.body.token;

    const toggleResponse = await request(app.getHttpServer())
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${danaTok}`)
      .send({ isRead: true });

    expect(toggleResponse.status).toBe(404);

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${eliTok}`);

    expect(booksResponse.status).toBe(200);
    const book = booksResponse.body.find((b: { id: string }) => b.id === bookId);
    expect(book).toMatchObject({ id: bookId, read: false });
  });

  it("TC-100 deleting another user's book returns not found", async () => {
    const priyaPw = randomUUID();
    const ninaPw = randomUUID();

    const priyaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "priya.books.tc100@example.com", password: priyaPw });

    expect(priyaRegisterResponse.status).toBe(201);

    const priyaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "priya.books.tc100@example.com", password: priyaPw });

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
      .send({ email: "nina.books.tc100@example.com", password: ninaPw });

    expect(ninaRegisterResponse.status).toBe(201);

    const ninaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nina.books.tc100@example.com", password: ninaPw });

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
