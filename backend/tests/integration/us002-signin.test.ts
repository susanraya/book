import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-002 sign in to my account", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-001 sign in with correct credentials returns a session token", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "maria.lopez@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "maria.lopez@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(200);
  });

  it("TC-003 sign in with correct email but wrong password is rejected with a generic message", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "maria.lopez@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "maria.lopez@example.com", password: "WrongPass1" });

    expect(signInResponse.status).toBe(401);
    expect(signInResponse.body).toHaveProperty("message");
    expect(signInResponse.body.message).not.toMatch(/password/i);
    expect(signInResponse.body.message).not.toMatch(/exist/i);
    expect(signInResponse.body).not.toHaveProperty("token");
  });

  it("TC-004 sign in with an email that has no account gets the same generic rejection", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "maria.lopez@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const wrongPasswordResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "maria.lopez@example.com", password: "WrongPass1" });

    const noAccountResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nonexistent.user@example.com", password: "AnyPass1" });

    expect(noAccountResponse.status).toBe(401);
    expect(noAccountResponse.body).toHaveProperty("message");
    expect(noAccountResponse.body.message).toBe(wrongPasswordResponse.body.message);
    expect(noAccountResponse.body).not.toHaveProperty("token");
  });
});
