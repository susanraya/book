/**
 * Handlers for Shelves.
 */
import { Body, Controller, HttpCode, Post, Req } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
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
