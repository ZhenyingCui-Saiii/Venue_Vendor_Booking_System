import { IsDateString, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateBlockedTimeslotDTO {
  @IsDateString()
  startAt: string;

  @IsDateString()
  endAt: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  reason?: string;
}
