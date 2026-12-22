/**
 * Request and response models for POST /shelves/:id/books.
 */
import { ApiProperty } from "@nestjs/swagger";

export class AddBookDto {
  @ApiProperty({
    description: "The book's title, required.",
    example: "Dune",
  })
  title!: string;

  @ApiProperty({
    description: "The book's author, required.",
    example: "Frank Herbert",
  })
  author!: string;
}

export class BookDto {
  @ApiProperty({ description: "The id of the book." })
  id!: string;

  @ApiProperty({ description: "The book's title." })
  title!: string;

  @ApiProperty({ description: "The book's author." })
  author!: string;

  @ApiProperty({ description: "Whether the book has been marked read. Starts false." })
  read!: boolean;
}
