import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";

import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { SessionGuard } from "./session.guard";
import { SessionsRepository } from "./sessions.repository";

/** Auth. Also registers the session guard every route in the app goes through. */
@Module({
  controllers: [AuthController],
  providers: [AuthService, SessionsRepository, { provide: APP_GUARD, useClass: SessionGuard }],
  exports: [SessionsRepository],
})
export class AuthModule {}
