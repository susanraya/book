/**
 * Request and response models for POST /auth/sign-in.
 */
import { ApiProperty } from "@nestjs/swagger";

export class SignInDto {
  @ApiProperty({
    description: "The email address to sign in with.",
    example: "maria.lopez@example.com",
  })
  email!: string;

  @ApiProperty({
    description: "The password to sign in with.",
    example: "P@ssw0rd1",
  })
  password!: string;
}

export class SignInResponseDto {
  @ApiProperty({
    description:
      "An opaque session token to use as the authentication credential for subsequent requests.",
  })
  sessionToken!: string;

  @ApiProperty({
    description: "The ISO-8601 timestamp at which the session will expire if left idle.",
  })
  expiresAt!: string;
}
