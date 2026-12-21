/**
 * Request and response models for POST /auth/register.
 */
import { ApiProperty } from "@nestjs/swagger";

export class RegisterDto {
  @ApiProperty({
    description: "The email address to register as the unique login identifier.",
    example: "alice.new@example.com",
  })
  email!: string;

  @ApiProperty({
    description: "The password to store, hashed, for this account.",
    example: "P@ssw0rd123",
  })
  password!: string;
}

export class RegisterResponseDto {
  @ApiProperty({ description: "The id of the newly created account." })
  id!: string;

  @ApiProperty({
    description: "The email address registered as the account's unique login identifier.",
  })
  email!: string;
}
