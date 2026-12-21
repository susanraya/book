/**
 * Handlers for API.
 *
 * Endpoints the approved API spec declares without naming a component that owns them.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Controller, Delete, Get, HttpCode, Patch, Post } from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";

import { notImplemented } from "../stubs";

@Controller()
export class ApiController {
  /** Self-register with email and password; rejects empty fields (400) and already-used email (409). Stores password bcrypt-hashed. */
  @ApiOperation({
    operationId: "post_auth_register",
    summary: "Self-register with email and password; rejects empty fields (400) and already-used email (409). Stores password bcrypt-hashed.",
  })
  @Post("/auth/register")
  postAuthRegister(): Record<string, string> {
    return notImplemented("POST /auth/register");
  }

  /** Sign in with email and password; returns an opaque session token in the body. Failures use a generic message that does not reveal whether the email exists. */
  @ApiOperation({
    operationId: "post_auth_sign_in",
    summary: "Sign in with email and password; returns an opaque session token in the body. Failures use a generic message that does not reveal whether the email exists.",
  })
  @HttpCode(200)
  @Post("/auth/sign-in")
  postAuthSignIn(): Record<string, string> {
    return notImplemented("POST /auth/sign-in");
  }

  /** End the current session by revoking its token server-side. */
  @ApiOperation({
    operationId: "post_auth_sign_out",
    summary: "End the current session by revoking its token server-side.",
  })
  @HttpCode(204)
  @Post("/auth/sign-out")
  postAuthSignOut(): Record<string, string> {
    return notImplemented("POST /auth/sign-out");
  }

  /** List the signed-in user's own shelves for the personal library view. */
  @ApiOperation({
    operationId: "get_shelves",
    summary: "List the signed-in user's own shelves for the personal library view.",
  })
  @Get("/shelves")
  getShelves(): Record<string, string> {
    return notImplemented("GET /shelves");
  }

  /** Create a shelf with a name of 1-100 characters, unique for this user. */
  @ApiOperation({
    operationId: "post_shelves",
    summary: "Create a shelf with a name of 1-100 characters, unique for this user.",
  })
  @Post("/shelves")
  postShelves(): Record<string, string> {
    return notImplemented("POST /shelves");
  }

  /** Rename a shelf the user owns under the same length and uniqueness rules. */
  @ApiOperation({
    operationId: "patch_shelves_id",
    summary: "Rename a shelf the user owns under the same length and uniqueness rules.",
  })
  @Patch("/shelves/:id")
  patchShelvesId(): Record<string, string> {
    return notImplemented("PATCH /shelves/:id");
  }

  /** Delete a shelf the user owns and all books on it. */
  @ApiOperation({
    operationId: "delete_shelves_id",
    summary: "Delete a shelf the user owns and all books on it.",
  })
  @HttpCode(204)
  @Delete("/shelves/:id")
  deleteShelvesId(): Record<string, string> {
    return notImplemented("DELETE /shelves/:id");
  }

  /** List a shelf's books newest-first with title, author and read status; empty list when none. */
  @ApiOperation({
    operationId: "get_shelves_id_books",
    summary: "List a shelf's books newest-first with title, author and read status; empty list when none.",
  })
  @Get("/shelves/:id/books")
  getShelvesIdBooks(): Record<string, string> {
    return notImplemented("GET /shelves/:id/books");
  }

  /** Add a book with required title and author; starts not-read. Blocked when the shelf is full. */
  @ApiOperation({
    operationId: "post_shelves_id_books",
    summary: "Add a book with required title and author; starts not-read. Blocked when the shelf is full.",
  })
  @Post("/shelves/:id/books")
  postShelvesIdBooks(): Record<string, string> {
    return notImplemented("POST /shelves/:id/books");
  }

  /** Toggle a book the user owns between read and not-read. */
  @ApiOperation({
    operationId: "patch_books_id",
    summary: "Toggle a book the user owns between read and not-read.",
  })
  @Patch("/books/:id")
  patchBooksId(): Record<string, string> {
    return notImplemented("PATCH /books/:id");
  }

  /** Delete a book the user owns from its shelf. */
  @ApiOperation({
    operationId: "delete_books_id",
    summary: "Delete a book the user owns from its shelf.",
  })
  @HttpCode(204)
  @Delete("/books/:id")
  deleteBooksId(): Record<string, string> {
    return notImplemented("DELETE /books/:id");
  }
}
