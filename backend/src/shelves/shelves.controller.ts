/**
 * Handlers for Shelves.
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

import { CreateShelfDto, ShelfDto } from "./dto/create-shelf.dto";
import { ShelvesService } from "./shelves.service";

@Controller()
export class ShelvesController {
  constructor(private readonly shelvesService: ShelvesService) {}

  /** List the signed-in user's own shelves for the personal library view. */
  @ApiOperation({
    operationId: "get_shelves",
    summary: "List the signed-in user's own shelves for the personal library view.",
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: ShelfDto, isArray: true })
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @Get("/shelves")
  getShelves(@Req() request: AuthenticatedRequest): Promise<ShelfDto[]> {
    return this.shelvesService.list(request.session!.userId);
  }

  /** Create a shelf with a name of 1-100 characters, unique for this user. */
  @ApiOperation({
    operationId: "post_shelves",
    summary: "Create a shelf with a name of 1-100 characters, unique for this user.",
  })
  @ApiBearerAuth()
  @ApiCreatedResponse({ type: ShelfDto })
  @ApiBadRequestResponse({ type: ErrorDto })
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @ApiConflictResponse({ type: ErrorDto })
  @HttpCode(201)
  @Post("/shelves")
  postShelves(
    @Body() body: CreateShelfDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<ShelfDto> {
    return this.shelvesService.create(request.session!.userId, body);
  }

  /** Rename a shelf the user owns under the same length and uniqueness rules. */
  @ApiOperation({
    operationId: "patch_shelves_id",
    summary: "Rename a shelf the user owns under the same length and uniqueness rules.",
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: ShelfDto })
  @ApiBadRequestResponse({ type: ErrorDto })
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @ApiNotFoundResponse({ type: ErrorDto })
  @ApiConflictResponse({ type: ErrorDto })
  @Patch("/shelves/:id")
  patchShelvesId(
    @Param("id") id: string,
    @Body() body: CreateShelfDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<ShelfDto> {
    return this.shelvesService.rename(request.session!.userId, id, body);
  }

  /** Delete a shelf the user owns and all books on it. */
  @ApiOperation({
    operationId: "delete_shelves_id",
    summary: "Delete a shelf the user owns and all books on it.",
  })
  @ApiBearerAuth()
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @ApiNotFoundResponse({ type: ErrorDto })
  @HttpCode(204)
  @Delete("/shelves/:id")
  deleteShelvesId(@Param("id") id: string, @Req() request: AuthenticatedRequest): Promise<void> {
    return this.shelvesService.remove(request.session!.userId, id);
  }
}
