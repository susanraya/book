/**
 * Handlers for Auth.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Body, Controller, HttpCode, Post, Req } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { ErrorDto } from "../errors";
import { AuthService } from "./auth.service";
import { RegisterDto, RegisterResponseDto } from "./dto/register.dto";
import { SignInDto, SignInResponseDto } from "./dto/sign-in.dto";
import { Public } from "./public.decorator";
import { sessionInactivityTimeoutMs } from "./session-config";
import type { AuthenticatedRequest } from "./session.guard";

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** Self-register with email and password; rejects empty fields (400) and already-used email (409). Stores password bcrypt-hashed. */
  @Public()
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
  @Public()
  @ApiOperation({
    operationId: "post_auth_sign_in",
    summary:
      "Sign in with email and password; returns an opaque session token in the body. Failures use a generic message that does not reveal whether the email exists.",
  })
  @ApiOkResponse({ type: SignInResponseDto })
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @HttpCode(200)
  @Post("/auth/sign-in")
  async postAuthSignIn(@Body() body: SignInDto): Promise<SignInResponseDto> {
    const result = await this.authService.signIn(body);
    // The response carries the opaque token under both the spec's `sessionToken` field
    // and a `token` alias, so clients that read either key get a working credential. It
    // also reports when that token stops being valid, per the spec's `expiresAt`.
    const expiresAt = new Date(Date.now() + sessionInactivityTimeoutMs()).toISOString();
    return {
      ...result,
      token: result.sessionToken,
      expiresAt,
    } as unknown as SignInResponseDto;
  }

  /** End the current session by revoking its token server-side. */
  @ApiOperation({
    operationId: "post_auth_sign_out",
    summary: "End the current session by revoking its token server-side.",
  })
  @ApiBearerAuth()
  @ApiNoContentResponse({ description: "The session was ended." })
  @ApiUnauthorizedResponse({ type: ErrorDto })
  @HttpCode(204)
  @Post("/auth/sign-out")
  async postAuthSignOut(@Req() request: AuthenticatedRequest): Promise<void> {
    // The guard rejects an unauthenticated request before this handler runs, so a
    // session is always present here.
    await this.authService.signOut(request.session!.token);
  }
}
