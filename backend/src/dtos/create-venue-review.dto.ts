import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class CreateVenueReviewDTO {
  @IsInt()
  @Min(1)
  bookingId: number;

  @IsInt()
  @Min(0)
  @Max(5)
  rating: number;

  @IsOptional()
  @IsString()
  comment?: string;
}
