import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-009 delete a shelf and its books", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-032 deleting a shelf that does not exist is rejected", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "nina@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "nina@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const deleteResponse = await request(app.getHttpServer())
      .delete("/shelves/00000000-0000-0000-0000-000000000000")
      .set("Authorization", `Bearer ${tok}`);

    expect(deleteResponse.status).toBe(404);
    expect(deleteResponse.body).toHaveProperty("message");
  });
});
