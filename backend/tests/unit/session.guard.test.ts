import type { ExecutionContext } from "@nestjs/common";
import { UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Public } from "../../src/auth/public.decorator";
import { SessionGuard } from "../../src/auth/session.guard";
import { SessionsRepository } from "../../src/auth/sessions.repository";

class PublicTarget {
  @Public()
  handler(): void {}
}

class ProtectedTarget {
  handler(): void {}
}

function contextFor(
  instance: { handler: () => void },
  request: Record<string, unknown>,
): ExecutionContext {
  return {
    getHandler: () => instance.handler,
    getClass: () => instance.constructor,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe("SessionGuard", () => {
  let repository: SessionsRepository;
  let guard: SessionGuard;

  beforeEach(() => {
    repository = new SessionsRepository();
    guard = new SessionGuard(new Reflector(), repository);
  });

  it("ac007 lets a request marked @Public() through with no token", async () => {
    const request = { headers: {} };
    const allowed = await guard.canActivate(contextFor(new PublicTarget(), request));
    expect(allowed).toBe(true);
  });

  it("ac007 rejects a protected request with no Authorization header", async () => {
    const request = { headers: {} };
    await expect(guard.canActivate(contextFor(new ProtectedTarget(), request))).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it("ac007 rejects a token that was revoked (signed out)", async () => {
    vi.spyOn(repository, "validate").mockResolvedValueOnce(undefined);
    const request = { headers: { authorization: `Bearer ${randomUUID()}` } };
    await expect(guard.canActivate(contextFor(new ProtectedTarget(), request))).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it("ac007 accepts a valid token and attaches the session to the request", async () => {
    const userId = randomUUID();
    const token = randomUUID();
    vi.spyOn(repository, "validate").mockResolvedValueOnce({ userId, token });
    const request: { headers: Record<string, string>; session?: unknown } = {
      headers: { authorization: `Bearer ${token}` },
    };
    const allowed = await guard.canActivate(contextFor(new ProtectedTarget(), request));
    expect(allowed).toBe(true);
    expect(request.session).toEqual({ userId, token });
  });

  it("ac008 rejects a token whose session is past its inactivity expiry", async () => {
    vi.spyOn(repository, "validate").mockResolvedValueOnce(undefined);
    const request = { headers: { authorization: `Bearer ${randomUUID()}` } };
    await expect(guard.canActivate(contextFor(new ProtectedTarget(), request))).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
