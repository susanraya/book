import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

const billingKeywords = /payment|subscription|billing|card|invoice|charge|plan|price/i;

describe("US-018 free to use with no payments", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-085 Register, create shelf, add and manage a book without any payment step", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "freeuser01@example.com", password: pw });

    expect(registerResponse.status).toBe(201);
    expect(registerResponse.body).toHaveProperty("id");
    expect(registerResponse.body).toHaveProperty("email", "freeuser01@example.com");
    expect(JSON.stringify(registerResponse.body)).not.toMatch(billingKeywords);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "freeuser01@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");
    expect(signInResponse.body).toHaveProperty("expiresAt");
    expect(JSON.stringify(signInResponse.body)).not.toMatch(billingKeywords);

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "My Shelf" });

    expect(createShelfResponse.status).toBe(201);
    expect(createShelfResponse.body).toHaveProperty("id");
    expect(createShelfResponse.body).toHaveProperty("name", "My Shelf");
    expect(JSON.stringify(createShelfResponse.body)).not.toMatch(billingKeywords);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Great Gatsby", author: "F. Scott Fitzgerald" });

    expect(addBookResponse.status).toBe(201);
    expect(addBookResponse.body).toHaveProperty("id");
    expect(addBookResponse.body).toHaveProperty("title", "The Great Gatsby");
    expect(addBookResponse.body).toHaveProperty("author", "F. Scott Fitzgerald");
    expect(addBookResponse.body).toHaveProperty("read", false);
    expect(JSON.stringify(addBookResponse.body)).not.toMatch(billingKeywords);

    const bookId = addBookResponse.body.id;

    const toggleResponse = await request(app.getHttpServer())
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: true });

    expect(toggleResponse.status).toBe(200);
    expect(toggleResponse.body).toHaveProperty("read", true);
    expect(JSON.stringify(toggleResponse.body)).not.toMatch(billingKeywords);
  });
});
