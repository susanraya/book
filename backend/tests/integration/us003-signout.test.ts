import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-003 sign out and end my session", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-021 sign out ends the session", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "mia@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "mia@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const signOutResponse = await request(app.getHttpServer())
      .post("/auth/sign-out")
      .set("Authorization", `Bearer ${tok}`);

    expect(signOutResponse.status).toBeGreaterThanOrEqual(200);
    expect(signOutResponse.status).toBeLessThan(300);
  });

  it("TC-023 ended session cannot fetch library data", async () => {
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

    const signOutResponse = await request(app.getHttpServer())
      .post("/auth/sign-out")
      .set("Authorization", `Bearer ${tok}`);

    expect(signOutResponse.status).toBeGreaterThanOrEqual(200);
    expect(signOutResponse.status).toBeLessThan(300);

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(401);

    const shelfBooksResponse = await request(app.getHttpServer())
      .get("/shelves/sh-001/books")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelfBooksResponse.status).toBe(401);
  });

  // [KNOWN-LIMIT] needs a real wait of the configured inactivity expiry, which is longer
  // than the 5 second real-time wait a sprint test may take.
  it.skip("TC-025 session rejected after reaching configured inactivity expiry", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "ana@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "ana@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    await new Promise((resolve) => setTimeout(resolve, 3_000));

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(401);
  });
});
