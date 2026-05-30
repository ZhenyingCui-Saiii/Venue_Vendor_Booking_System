import { IsInt, IsNotEmpty, IsString, Min } from "class-validator";

export class CreateVendorCommentDTO {
  @IsInt()
  @Min(1)
  bookingId: number;

  @IsString()
  @IsNotEmpty()
  text: string;
}
