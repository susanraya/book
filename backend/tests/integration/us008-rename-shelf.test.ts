import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-008 rename a shelf", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-037 rename a shelf to a new unique name", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "noa.rename@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "noa.rename@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const mysteryResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Mystery" });

    expect(mysteryResponse.status).toBe(201);

    const mysteryId = mysteryResponse.body.id;

    const thrillerResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Thriller" });

    expect(thrillerResponse.status).toBe(201);

    const renameResponse = await request(app.getHttpServer())
      .patch(`/shelves/${mysteryId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });

    expect(renameResponse.status).toBe(200);
    expect(renameResponse.body).toHaveProperty("id", mysteryId);
    expect(renameResponse.body).toHaveProperty("name", "Classics");
  });

  it("TC-039 rename rejected when the shelf belongs to another user", async () => {
    const luisPw = randomUUID();
    const anaPw = randomUUID();

    const luisRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "luis.rename@example.com", password: luisPw });

    expect(luisRegisterResponse.status).toBe(201);

    const luisSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "luis.rename@example.com", password: luisPw });

    expect(luisSignInResponse.status).toBe(200);
    expect(luisSignInResponse.body).toHaveProperty("token");

    const luisTok = luisSignInResponse.body.token;

    const fictionResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${luisTok}`)
      .send({ name: "Fiction" });

    expect(fictionResponse.status).toBe(201);

    const fictionId = fictionResponse.body.id;

    const anaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "ana.rename@example.com", password: anaPw });

    expect(anaRegisterResponse.status).toBe(201);

    const anaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "ana.rename@example.com", password: anaPw });

    expect(anaSignInResponse.status).toBe(200);
    expect(anaSignInResponse.body).toHaveProperty("token");

    const anaTok = anaSignInResponse.body.token;

    const nonfictionResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${anaTok}`)
      .send({ name: "Nonfiction" });

    expect(nonfictionResponse.status).toBe(201);

    const renameResponse = await request(app.getHttpServer())
      .patch(`/shelves/${fictionId}`)
      .set("Authorization", `Bearer ${anaTok}`)
      .send({ name: "My Fiction Shelf" });

    expect(renameResponse.status).toBe(404);
    expect(renameResponse.body).toHaveProperty("message");
  });

  it("TC-040 rename rejected when the name matches another of the user's shelves", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "noa.duplicate@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "noa.duplicate@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const mysteryResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Mystery" });

    expect(mysteryResponse.status).toBe(201);

    const mysteryId = mysteryResponse.body.id;

    const thrillerResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Thriller" });

    expect(thrillerResponse.status).toBe(201);

    const renameResponse = await request(app.getHttpServer())
      .patch(`/shelves/${mysteryId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Thriller" });

    expect(renameResponse.status).toBe(409);
    expect(renameResponse.body).toHaveProperty("message");
    expect(renameResponse.body.message).toMatch(/taken|already/i);

    const checkMysteryResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(checkMysteryResponse.status).toBe(200);
  });

  it("TC-042 rename rejected for empty or too-long names", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "noa.badnames@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "noa.badnames@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const mysteryResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Mystery" });

    expect(mysteryResponse.status).toBe(201);

    const mysteryId = mysteryResponse.body.id;

    const emptyNameResponse = await request(app.getHttpServer())
      .patch(`/shelves/${mysteryId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "" });

    expect(emptyNameResponse.status).toBe(400);
    expect(emptyNameResponse.body).toHaveProperty("message");
    expect(emptyNameResponse.body.message).toMatch(/required/i);

    const longName = "a".repeat(101);

    const longNameResponse = await request(app.getHttpServer())
      .patch(`/shelves/${mysteryId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: longName });

    expect(longNameResponse.status).toBe(400);
    expect(longNameResponse.body).toHaveProperty("message");
    expect(longNameResponse.body.message).toMatch(/100/);
  });
});
