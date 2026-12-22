import type { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-006 view my personal library of shelves", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-027 list shelves returns only the signed-in user's own shelves", async () => {
    const luisPw = randomUUID();
    const anaPw = randomUUID();

    const luisRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "luis@example.com", password: luisPw });

    expect(luisRegisterResponse.status).toBe(201);

    const anaRegisterResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "ana@example.com", password: anaPw });

    expect(anaRegisterResponse.status).toBe(201);

    const luisSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "luis@example.com", password: luisPw });

    expect(luisSignInResponse.status).toBe(200);
    expect(luisSignInResponse.body).toHaveProperty("token");

    const luisTok = luisSignInResponse.body.token;

    const anaSignInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "ana@example.com", password: anaPw });

    expect(anaSignInResponse.status).toBe(200);
    expect(anaSignInResponse.body).toHaveProperty("token");

    const anaTok = anaSignInResponse.body.token;

    const luisCreateShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${luisTok}`)
      .send({ name: "Fiction" });

    expect(luisCreateShelfResponse.status).toBe(201);

    const anaCreateShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${anaTok}`)
      .send({ name: "Nonfiction" });

    expect(anaCreateShelfResponse.status).toBe(201);

    const luisShelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${luisTok}`);

    expect(luisShelvesResponse.status).toBe(200);
    const shelfNames = luisShelvesResponse.body.map((shelf: { name: string }) => shelf.name);
    expect(shelfNames).toContain("Fiction");
    expect(shelfNames).not.toContain("Nonfiction");
  });

  it("TC-029 list shelves returns an empty list for a user with no shelves", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "owen.empty@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "owen.empty@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(200);
    expect(shelvesResponse.body).toEqual([]);
  });

  it("TC-049 create shelf with a valid unique name succeeds and appears in the list", async () => {
    const pw = randomUUID();

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "noah.create@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "noah.create@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });

    expect(createShelfResponse.status).toBe(201);
    expect(createShelfResponse.body).toHaveProperty("id");
    expect(createShelfResponse.body).toHaveProperty("name", "Classics");

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(200);
    const shelfNames = shelvesResponse.body.map((shelf: { name: string }) => shelf.name);
    expect(shelfNames).toContain("Classics");
  });
});
