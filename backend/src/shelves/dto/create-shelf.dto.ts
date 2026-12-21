/**
 * Request and response models for POST /shelves.
 */
import { ApiProperty } from "@nestjs/swagger";

export class CreateShelfDto {
  @ApiProperty({
    description: "The shelf's name, 1 to 100 characters, unique among this user's shelves.",
    example: "Mystery",
  })
  name!: string;
}

export class ShelfDto {
  @ApiProperty({ description: "The id of the shelf." })
  id!: string;

  @ApiProperty({ description: "The shelf's name." })
  name!: string;
}
