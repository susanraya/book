import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-013 mark a book read or not-read", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-072 reject toggling a book that does not exist", async () => {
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

    const missingBookId = randomUUID();

    const toggleResponse = await request(app.getHttpServer())
      .patch(`/books/${missingBookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: true });

    expect(toggleResponse.status).toBe(404);
  });

  it("TC-073 reject marking a book not owned by the user as read", async () => {
    const eliPw = randomUUID();
    const danaPw = randomUUID();

    const eliRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "eli.reader@example.com", password: eliPw });

    expect(eliRegisterResponse.status).toBe(201);

    const eliSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "eli.reader@example.com", password: eliPw });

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
      .send({ email: "dana.reader.tc073@example.com", password: danaPw });

    expect(danaRegisterResponse.status).toBe(201);

    const danaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "dana.reader.tc073@example.com", password: danaPw });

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

  it("TC-076 reject toggling a book owned by another user", async () => {
    const eliPw = randomUUID();
    const danaPw = randomUUID();

    const eliRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "eli.reader.tc076@example.com", password: eliPw });

    expect(eliRegisterResponse.status).toBe(201);

    const eliSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "eli.reader.tc076@example.com", password: eliPw });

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
      .send({ title: "Educated", author: "Tara Westover" });

    expect(addBookResponse.status).toBe(201);

    const bookId = addBookResponse.body.id;

    const markReadResponse = await request(app.getHttpServer())
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${eliTok}`)
      .send({ isRead: true });

    expect(markReadResponse.status).toBe(200);
    expect(markReadResponse.body).toHaveProperty("read", true);

    const danaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "dana.reader.tc076@example.com", password: danaPw });

    expect(danaRegisterResponse.status).toBe(201);

    const danaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "dana.reader.tc076@example.com", password: danaPw });

    expect(danaSignInResponse.status).toBe(200);
    expect(danaSignInResponse.body).toHaveProperty("token");

    const danaTok = danaSignInResponse.body.token;

    const toggleResponse = await request(app.getHttpServer())
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${danaTok}`)
      .send({ isRead: false });

    expect(toggleResponse.status).toBe(404);

    const booksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${eliTok}`);

    expect(booksResponse.status).toBe(200);
    const book = booksResponse.body.find((b: { id: string }) => b.id === bookId);
    expect(book).toMatchObject({ id: bookId, read: true });
  });
});
