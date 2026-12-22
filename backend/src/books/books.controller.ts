/**
 * Handlers for Books.
 */
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Req } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { ErrorDto } from "../errors";
import type { AuthenticatedRequest } from "../auth/session.guard";

import { AddBookDto, BookDto } from "./dto/add-book.dto";
import { ToggleBookDto } from "./dto/toggle-book.dto";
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

  /** List a shelf's books newest-first with title, author and read status; empty list when none. */
  @ApiOperation({
    operationId: "get_shelves_id_books",
    summary:
      "List a shelf's books newest-first with title, author and read status; empty list when none.",
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: BookDto, isArray: true })
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @ApiNotFoundResponse({ type: ErrorDto })
  @Get("/shelves/:id/books")
  getShelvesIdBooks(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<BookDto[]> {
    return this.booksService.list(request.session!.userId, id);
  }

  /** Toggle a book the user owns between read and not-read. */
  @ApiOperation({
    operationId: "patch_books_id",
    summary: "Toggle a book the user owns between read and not-read.",
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: BookDto })
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @ApiNotFoundResponse({ type: ErrorDto })
  @Patch("/books/:id")
  patchBooksId(
    @Param("id") id: string,
    @Body() body: ToggleBookDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<BookDto> {
    return this.booksService.toggle(request.session!.userId, id, body);
  }

  /** Delete a book the user owns from its shelf. */
  @ApiOperation({
    operationId: "delete_books_id",
    summary: "Delete a book the user owns from its shelf.",
  })
  @ApiBearerAuth()
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @ApiNotFoundResponse({ type: ErrorDto })
  @HttpCode(204)
  @Delete("/books/:id")
  deleteBooksId(@Param("id") id: string, @Req() request: AuthenticatedRequest): Promise<void> {
    return this.booksService.delete(request.session!.userId, id);
  }
}
