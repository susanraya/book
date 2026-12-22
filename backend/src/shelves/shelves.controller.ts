/**
 * Handlers for Shelves.
 */
import { Body, Controller, Get, HttpCode, Post, Req } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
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
}
