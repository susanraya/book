/**
 * Marks a handler as reachable without a valid session: used on sign-in, registration and
 * the health check, which `SessionGuard` lets through unconditionally.
 */
import { SetMetadata } from "@nestjs/common";

export const IS_PUBLIC_KEY = "isPublic";

export const Public = (): MethodDecorator & ClassDecorator => SetMetadata(IS_PUBLIC_KEY, true);
