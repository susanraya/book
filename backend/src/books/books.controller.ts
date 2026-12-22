/**
 * Handlers for Books.
 */
import { Body, Controller, HttpCode, Param, Post, Req } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { ErrorDto } from "../errors";
import type { AuthenticatedRequest } from "../auth/session.guard";

import { AddBookDto, BookDto } from "./dto/add-book.dto";
import { BooksService } from "./books.service";

@Controller()
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  /** Add a book with required title and author; starts not-read. Blocked when the shelf is full. */
  @ApiOperation({
    operationId: "post_shelves_id_books",
    summary:
      "Add a book with required title and author; starts not-read. Blocked when the shelf is full.",
  })
  @ApiBearerAuth()
  @ApiCreatedResponse({ type: BookDto })
  @ApiBadRequestResponse({ type: ErrorDto })
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @ApiNotFoundResponse({ type: ErrorDto })
  @ApiConflictResponse({ type: ErrorDto })
  @HttpCode(201)
  @Post("/shelves/:id/books")
  postShelvesIdBooks(
    @Param("id") id: string,
    @Body() body: AddBookDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<BookDto> {
    return this.booksService.add(request.session!.userId, id, body);
  }
}
