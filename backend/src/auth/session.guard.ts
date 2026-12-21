/**
 * Guards every route by default: a request must carry `Authorization: Bearer <token>`
 * naming a session that is neither revoked (signed out) nor past its inactivity expiry.
 * A handler marked `@Public()` (sign-in, registration, the health check) is let through
 * with no token at all.
 */
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";

import { AUTH_SESSION_INVALID } from "../errors";

import { IS_PUBLIC_KEY } from "./public.decorator";
import { SessionsRepository } from "./sessions.repository";

export type AuthenticatedRequest = Request & { session?: { userId: string; token: string } };

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessionsRepository: SessionsRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractToken(request);
    const invalid = () =>
      new UnauthorizedException({
        code: AUTH_SESSION_INVALID.code,
        message: AUTH_SESSION_INVALID.message,
      });
    if (!token) {
      throw invalid();
    }

    const session = await this.sessionsRepository.validate(token);
    if (!session) {
      throw invalid();
    }

    request.session = session;
    return true;
  }
}

function extractToken(request: Request): string | undefined {
  const header = request.headers.authorization;
  if (!header) return undefined;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return undefined;
  return token;
}
