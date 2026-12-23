import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp } from "../../src/app";

describe("US-017 use the app on mobile and desktop browsers", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("TC-089 core action endpoints succeed for the mobile-facing flow", async () => {
    const pw = "Testpass1!";

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "leo.mobile@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "leo.mobile@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Mobile Reads" });

    expect(createShelfResponse.status).toBe(201);
    expect(createShelfResponse.body).toHaveProperty("id");
    expect(createShelfResponse.body).toHaveProperty("name", "Mobile Reads");

    const shelfId = createShelfResponse.body.id;

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Night Circus", author: "Erin Morgenstern" });

    expect(addBookResponse.status).toBe(201);
    expect(addBookResponse.body).toHaveProperty("id");
    expect(addBookResponse.body).toHaveProperty("title", "The Night Circus");
    expect(addBookResponse.body).toHaveProperty("author", "Erin Morgenstern");
    expect(addBookResponse.body).toHaveProperty("read", false);

    const bookId = addBookResponse.body.id;

    const listBooksResponse = await request(app.getHttpServer())
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(listBooksResponse.status).toBe(200);
    expect(listBooksResponse.body).toHaveLength(1);
    expect(listBooksResponse.body[0]).toMatchObject({
      id: bookId,
      title: "The Night Circus",
      author: "Erin Morgenstern",
      read: false,
    });

    const markReadResponse = await request(app.getHttpServer())
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: true });

    expect(markReadResponse.status).toBe(200);
    expect(markReadResponse.body).toHaveProperty("read", true);

    const signOutResponse = await request(app.getHttpServer())
      .post("/auth/sign-out")
      .set("Authorization", `Bearer ${tok}`);

    expect(signOutResponse.status).toBe(204);
  });

  it("TC-091 core action endpoints succeed for the desktop-facing flow", async () => {
    const pw = "Testpass1!";

    const registerResponse = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "tom.desktop@example.com", password: pw });

    expect(registerResponse.status).toBe(201);

    const signInResponse = await request(app.getHttpServer())
      .post("/auth/sign-in")
      .send({ email: "tom.desktop@example.com", password: pw });

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.body).toHaveProperty("token");

    const tok = signInResponse.body.token;

    const createShelfResponse = await request(app.getHttpServer())
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Desktop Reads" });

    expect(createShelfResponse.status).toBe(201);
    expect(createShelfResponse.body).toHaveProperty("id");
    expect(createShelfResponse.body).toHaveProperty("name", "Desktop Reads");

    const shelfId = createShelfResponse.body.id;

    const renameShelfResponse = await request(app.getHttpServer())
      .patch(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Desktop Classics" });

    expect(renameShelfResponse.status).toBe(200);
    expect(renameShelfResponse.body).toHaveProperty("id", shelfId);
    expect(renameShelfResponse.body).toHaveProperty("name", "Desktop Classics");

    const addBookResponse = await request(app.getHttpServer())
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Sapiens", author: "Yuval Noah Harari" });

    expect(addBookResponse.status).toBe(201);
    expect(addBookResponse.body).toHaveProperty("id");
    expect(addBookResponse.body).toHaveProperty("title", "Sapiens");
    expect(addBookResponse.body).toHaveProperty("author", "Yuval Noah Harari");
    expect(addBookResponse.body).toHaveProperty("read", false);

    const bookId = addBookResponse.body.id;

    const deleteBookResponse = await request(app.getHttpServer())
      .delete(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`);

    expect(deleteBookResponse.status).toBe(204);

    const deleteShelfResponse = await request(app.getHttpServer())
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`);

    expect(deleteShelfResponse.status).toBe(204);

    const shelvesResponse = await request(app.getHttpServer())
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(200);
    expect(
      shelvesResponse.body.find((shelf: { id: string }) => shelf.id === shelfId),
    ).toBeUndefined();
  });
});
