import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from "class-validator";

export class CreateBookingDTO {
  @IsInt()
  @Min(1)
  venueId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  eventName: string;

  @IsInt()
  @Min(1)
  numGuests: number;

  @IsDateString()
  startAt: string;

  @IsDateString()
  endAt: string;

  @IsOptional()
  @IsString()
  hirerNote?: string;
}
