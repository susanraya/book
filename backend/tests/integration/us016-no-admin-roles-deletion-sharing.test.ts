import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-016 no admin, roles, account deletion, or sharing", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-083 Shelves list exposes no admin, role or sharing data", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "luis@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "luis@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fiction" });

    expect(createShelfResponse.status).toBe(201);

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "1984", author: "George Orwell" });

    expect(addBookResponse.status).toBe(201);

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(200);
    expect(Array.isArray(shelvesResponse.body)).toBe(true);

    const shelf = shelvesResponse.body.find((s: { id: string }) => s.id === shelfId);
    expect(shelf).toBeDefined();

    const shelfKeys = Object.keys(shelf).map((key) => key.toLowerCase());
    for (const key of shelfKeys) {
      expect(key).not.toMatch(/role|admin|share|shared|sharing|permission|owner|collaborat/i);
    }

    expect(shelf).toHaveProperty("id");
    expect(shelf).toHaveProperty("name");

    const bodyAsText = JSON.stringify(shelvesResponse.body).toLowerCase();
    expect(bodyAsText).not.toMatch(/"role"|"admin"|"share"|"shared"|"permission"|"collaborat/);
  });
});
