/**
 * Request model for PATCH /books/:id.
 */
import { ApiProperty } from "@nestjs/swagger";

export class ToggleBookDto {
  @ApiProperty({ description: "The new read status for the book." })
  isRead!: boolean;
}
