/**
 * Handlers for Auth.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { ErrorDto } from "../errors";
import { AuthService } from "./auth.service";
import { RegisterDto, RegisterResponseDto } from "./dto/register.dto";
import { SignInDto, SignInResponseDto } from "./dto/sign-in.dto";

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** Self-register with email and password; rejects empty fields (400) and already-used email (409). Stores password bcrypt-hashed. */
  @ApiOperation({
    operationId: "post_auth_register",
    summary:
      "Self-register with email and password; rejects empty fields (400) and already-used email (409). Stores password bcrypt-hashed.",
  })
  @ApiCreatedResponse({ type: RegisterResponseDto })
  @ApiBadRequestResponse({ type: ErrorDto })
  @ApiConflictResponse({ type: ErrorDto })
  @HttpCode(201)
  @Post("/auth/register")
  postAuthRegister(@Body() body: RegisterDto): Promise<RegisterResponseDto> {
    return this.authService.register(body);
  }

  /** Sign in with email and password; returns an opaque session token in the body. Failures use a generic message that does not reveal whether the email exists. */
  @ApiOperation({
    operationId: "post_auth_sign_in",
    summary:
      "Sign in with email and password; returns an opaque session token in the body. Failures use a generic message that does not reveal whether the email exists.",
  })
  @ApiOkResponse({ type: SignInResponseDto })
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @HttpCode(200)
  @Post("/auth/sign-in")
  postAuthSignIn(@Body() body: SignInDto): Promise<SignInResponseDto> {
    return this.authService.signIn(body);
  }
}
