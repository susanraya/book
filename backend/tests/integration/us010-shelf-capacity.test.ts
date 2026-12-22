import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";
import { MAX_BOOKS_PER_SHELF } from "../../src/books/books.service";

describe("US-010 blocked from exceeding shelf capacity", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-047 a changed global shelf limit blocks two different users at the same count", async () => {
    const omarPw = randomUUID();
    const priyaPw = randomUUID();

    const omarRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "omar.reader@example.com", password: omarPw });

    expect(omarRegisterResponse.status).toBe(201);

    const omarSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "omar.reader@example.com", password: omarPw });

    expect(omarSignInResponse.status).toBe(200);
    expect(omarSignInResponse.body).toHaveProperty("token");

    const omarTok = omarSignInResponse.body.token;

    const omarShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${omarTok}`)
      .send({ name: "Classics" });

    expect(omarShelfResponse.status).toBe(201);

    const omarShelfId = omarShelfResponse.body.id;

    for (let i = 1; i <= MAX_BOOKS_PER_SHELF; i += 1) {
      const seedResponse = await request(app.getHttpServer())
        .post(`/shelves/${omarShelfId}/books`)
        .set("Authorization", `Bearer ${omarTok}`)
        .send({ title: `Classic ${i}`, author: `Author ${i}` });

      expect(seedResponse.status).toBe(201);
    }

    const omarBeforeListResponse = await request(app.getHttpServer())
      .get(`/shelves/${omarShelfId}/books`)
      .set("Authorization", `Bearer ${omarTok}`);

    expect(omarBeforeListResponse.status).toBe(200);

    const omarAddResponse = await request(app.getHttpServer())
      .post(`/shelves/${omarShelfId}/books`)
      .set("Authorization", `Bearer ${omarTok}`)
      .send({ title: "One Too Many", author: "Author X" });

    expect(omarAddResponse.status).toBe(409);
    expect(omarAddResponse.body).toHaveProperty("message");
    expect(omarAddResponse.body.message).toMatch(/full/i);

    const omarAfterListResponse = await request(app.getHttpServer())
      .get(`/shelves/${omarShelfId}/books`)
      .set("Authorization", `Bearer ${omarTok}`);

    expect(omarAfterListResponse.status).toBe(200);
    expect(omarAfterListResponse.body).toEqual(omarBeforeListResponse.body);

    const priyaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "priya.reader@example.com", password: priyaPw });

    expect(priyaRegisterResponse.status).toBe(201);

    const priyaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "priya.reader@example.com", password: priyaPw });

    expect(priyaSignInResponse.status).toBe(200);
    expect(priyaSignInResponse.body).toHaveProperty("token");

    const priyaTok = priyaSignInResponse.body.token;

    const priyaShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${priyaTok}`)
      .send({ name: "Mysteries" });

    expect(priyaShelfResponse.status).toBe(201);

    const priyaShelfId = priyaShelfResponse.body.id;

    for (let i = 1; i <= MAX_BOOKS_PER_SHELF; i += 1) {
      const seedResponse = await request(app.getHttpServer())
        .post(`/shelves/${priyaShelfId}/books`)
        .set("Authorization", `Bearer ${priyaTok}`)
        .send({ title: `Mystery ${i}`, author: `Author ${i}` });

      expect(seedResponse.status).toBe(201);
    }

    const priyaBeforeListResponse = await request(app.getHttpServer())
      .get(`/shelves/${priyaShelfId}/books`)
      .set("Authorization", `Bearer ${priyaTok}`);

    expect(priyaBeforeListResponse.status).toBe(200);

    const priyaAddResponse = await request(app.getHttpServer())
      .post(`/shelves/${priyaShelfId}/books`)
      .set("Authorization", `Bearer ${priyaTok}`)
      .send({ title: "One Too Many", author: "Author X" });

    expect(priyaAddResponse.status).toBe(409);
    expect(priyaAddResponse.body).toHaveProperty("message");
    expect(priyaAddResponse.body.message).toMatch(/full/i);
    expect(priyaAddResponse.status).toBe(omarAddResponse.status);
    expect(priyaAddResponse.body.message).toBe(omarAddResponse.body.message);

    const priyaAfterListResponse = await request(app.getHttpServer())
      .get(`/shelves/${priyaShelfId}/books`)
      .set("Authorization", `Bearer ${priyaTok}`);

    expect(priyaAfterListResponse.status).toBe(200);
    expect(priyaAfterListResponse.body).toEqual(priyaBeforeListResponse.body);
  });
});
