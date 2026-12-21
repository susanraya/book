import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-001 self-register with email and password", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-007 successful self-registration then sign-in", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "alice.new@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "alice.new@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");
  });

  it("TC-009 registering with an already-used email is rejected", async () => {
    const firstPw = randomUUID();
    const secondPw = randomUUID();

    const firstResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "carol@example.com", password: firstPw });

    expect(firstResponse.status).toBe(201);

    const secondResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "carol@example.com", password: secondPw });

    expect(secondResponse.status).toBe(409);
    expect(secondResponse.body).toHaveProperty("message");
    expect(secondResponse.body.message).toMatch(/already/i);
  });

  it("TC-011 registration rejected when email is missing", async () => {
    const pw = randomUUID();

    const response = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "", password: pw });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
    expect(response.body.message).toMatch(/email/i);
    expect(response.body.message).toMatch(/password/i);
  });

  it("TC-012 registration rejected when password is missing", async () => {
    const response = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "erin@example.com", password: "" });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
    expect(response.body.message).toMatch(/email/i);
    expect(response.body.message).toMatch(/password/i);
  });
});
