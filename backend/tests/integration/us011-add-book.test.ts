import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-011 add a book to a shelf", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-057 add book to a non-full owned shelf succeeds", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "owen.classics@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "owen.classics@example.com", password: pw });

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
    expect(addBookResponse.body).toHaveProperty("id");
    expect(addBookResponse.body).toHaveProperty("title", "Dune");
    expect(addBookResponse.body).toHaveProperty("author", "Frank Herbert");
    expect(addBookResponse.body).toHaveProperty("read", false);
  });

  it("TC-058 add book blocked when shelf is full", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "priya.overflow@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "priya.overflow@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Overflow" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    for (let i = 1; i <= 50; i += 1) {
      const seedResponse = await request(app.getHttpServer())
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Book ${i}`, author: `Author ${i}` });

      expect(seedResponse.status).toBe(201);
    }

    const beforeListResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(beforeListResponse.status).toBe(200);

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Moby Dick", author: "Herman Melville" });

    expect(addBookResponse.status).toBe(409);
    expect(addBookResponse.body).toHaveProperty("message");
    expect(addBookResponse.body.message).toMatch(/full/i);

    const afterListResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(afterListResponse.status).toBe(200);
    expect(afterListResponse.body).toEqual(beforeListResponse.body);
  });

  it("TC-059 add book fails when shelf does not exist", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "owen.noshelf@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "owen.noshelf@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const missingShelfId = randomUUID();

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${missingShelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "1984", author: "George Orwell" });

    expect(addBookResponse.status).toBe(404);
    expect(addBookResponse.body).toHaveProperty("message");
  });

  it("TC-060 add book fails when shelf belongs to another user", async () => {
    const ownerPw = randomUUID();
    const otherPw = randomUUID();

    const ownerRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "nina.private@example.com", password: ownerPw });

    expect(ownerRegisterResponse.status).toBe(201);

    const ownerSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nina.private@example.com", password: ownerPw });

    expect(ownerSignInResponse.status).toBe(200);
    expect(ownerSignInResponse.body).toHaveProperty("token");

    const ownerTok = ownerSignInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${ownerTok}`)
      .send({ name: "Private Picks" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const otherRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "owen.outsider@example.com", password: otherPw });

    expect(otherRegisterResponse.status).toBe(201);

    const otherSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "owen.outsider@example.com", password: otherPw });

    expect(otherSignInResponse.status).toBe(200);
    expect(otherSignInResponse.body).toHaveProperty("token");

    const otherTok = otherSignInResponse.body.token;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${otherTok}`)
      .send({ title: "Brave New World", author: "Aldous Huxley" });

    expect(addBookResponse.status).toBe(404);
    expect(addBookResponse.body).toHaveProperty("message");
  });

  it("TC-063 add book fails when title is missing", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "owen.notitle@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "owen.notitle@example.com", password: pw });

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
      .send({ title: "", author: "Frank Herbert" });

    expect(addBookResponse.status).toBe(400);
    expect(addBookResponse.body).toHaveProperty("message");
    expect(addBookResponse.body.message).toMatch(/title/i);
    expect(addBookResponse.body.message).toMatch(/author/i);
  });

  it("TC-064 add book fails when author is missing", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "owen.noauthor@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "owen.noauthor@example.com", password: pw });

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
      .send({ title: "Dune", author: "" });

    expect(addBookResponse.status).toBe(400);
    expect(addBookResponse.body).toHaveProperty("message");
    expect(addBookResponse.body.message).toMatch(/title/i);
    expect(addBookResponse.body.message).toMatch(/author/i);
  });
});
