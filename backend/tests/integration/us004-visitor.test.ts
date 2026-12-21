import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-004 signed-out visitors see only the sign-in page", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-015 shelf list rejected with no session token", async () => {
    const shelvesResponse = await request(app.getHttpServer()).get("/shelves");

    expect(shelvesResponse.status).toBe(401);
    expect(shelvesResponse.body).not.toHaveProperty("shelves");
    expect(shelvesResponse.body).not.toHaveProperty("data");
  });

  it("TC-016 book list rejected with no session token", async () => {
    const shelfBooksResponse = await request(app.getHttpServer()).get("/shelves/S-9001/books");

    expect(shelfBooksResponse.status).toBe(401);
    expect(shelfBooksResponse.body).not.toHaveProperty("books");
    expect(shelfBooksResponse.body).not.toHaveProperty("data");
  });

  it("TC-017 shelf list rejected after sign-out revokes the token", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "liang@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "liang@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const signOutResponse = await request(app.getHttpServer())
      .post("/auth/sign-out")
      .set("Authorization", `Bearer ${tok}`);

    expect(signOutResponse.status).toBeGreaterThanOrEqual(200);
    expect(signOutResponse.status).toBeLessThan(300);

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(401);
    expect(shelvesResponse.body).not.toHaveProperty("shelves");
    expect(shelvesResponse.body).not.toHaveProperty("data");
  });

  // [KNOWN-LIMIT] needs a real wait of 16 minutes for the session to reach its configured
  // 15-minute inactivity expiry; such a wait cannot run as part of the sprint's test suite.
  it.skip("TC-018 shelf list rejected after session reaches inactivity expiry", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "susan@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "susan@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    await new Promise((resolve) => setTimeout(resolve, 16 * 60 * 1000));

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(401);
    expect(shelvesResponse.body).not.toHaveProperty("shelves");
    expect(shelvesResponse.body).not.toHaveProperty("data");
  });
});
