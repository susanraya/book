import { Module } from "@nestjs/common";

import { ApiController } from "./api.controller";

/** API. */
@Module({ controllers: [ApiController] })
export class ApiModule {}
