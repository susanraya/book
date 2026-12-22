/**
 * Handlers for API.
 *
 * Endpoints the approved API spec declares without naming a component that owns them.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Controller, Delete, HttpCode, Patch } from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";

import { notImplemented } from "../stubs";

@Controller()
export class ApiController {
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
