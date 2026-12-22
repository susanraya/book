/**
 * The API's error body and error codes.
 *
 * Every error response across every endpoint uses `ErrorDto`. Each endpoint response
 * that can fail declares one of the codes below via `@ApiResponse({ type: ErrorDto })`.
 */
import { ApiProperty } from "@nestjs/swagger";

/** The single shape every error response uses, across every endpoint. */
export class ErrorDto {
  @ApiProperty({
    description: "A stable machine-readable error code.",
    example: "EMAIL_ALREADY_REGISTERED",
  })
  code!: string;

  @ApiProperty({ description: "A short human-readable message describing the error." })
  message!: string;
}

export const AUTH_MISSING_FIELDS = {
  status: 400,
  code: "AUTH_MISSING_FIELDS",
  message: "Email and password are both required.",
};

export const AUTH_EMAIL_ALREADY_REGISTERED = {
  status: 409,
  code: "EMAIL_ALREADY_REGISTERED",
  message: "This email address is already registered.",
};

export const AUTH_SIGN_IN_FAILED = {
  status: 401,
  code: "SIGN_IN_FAILED",
  message: "The email or password you entered is incorrect.",
};

export const AUTH_SESSION_INVALID = {
  status: 401,
  code: "SESSION_INVALID",
  message: "Your session has ended or expired. Please sign in again.",
};

export const SHELF_NAME_REQUIRED = {
  status: 400,
  code: "SHELF_NAME_REQUIRED",
  message: "A shelf name is required.",
};

export const SHELF_NAME_TOO_LONG = {
  status: 400,
  code: "SHELF_NAME_TOO_LONG",
  message: "A shelf name must be at most 100 characters.",
};

export const SHELF_NAME_TAKEN = {
  status: 409,
  code: "SHELF_NAME_TAKEN",
  message: "You already have a shelf with this name.",
};

export const SHELF_NOT_FOUND = {
  status: 404,
  code: "SHELF_NOT_FOUND",
  message: "This shelf does not exist.",
};

export const SHELF_FULL = {
  status: 409,
  code: "SHELF_FULL",
  message: "This shelf is full.",
};

export const BOOK_FIELDS_REQUIRED = {
  status: 400,
  code: "BOOK_FIELDS_REQUIRED",
  message: "Title and author are both required.",
};

export const BOOK_NOT_FOUND = {
  status: 404,
  code: "BOOK_NOT_FOUND",
  message: "This book does not exist.",
};
