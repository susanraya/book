import { Module } from "@nestjs/common";

import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { SessionsRepository } from "./sessions.repository";

/** Auth. */
@Module({ controllers: [AuthController], providers: [AuthService, SessionsRepository] })
export class AuthModule {}
