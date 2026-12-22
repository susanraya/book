/**
 * Handlers for API.
 *
 * Endpoints the approved API spec declares without naming a component that owns them.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Controller, Delete, HttpCode } from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";

import { notImplemented } from "../stubs";

@Controller()
export class ApiController {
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
