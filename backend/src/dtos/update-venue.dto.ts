import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export class UpdateVenueDTO {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    name?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    description?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    address?: string;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 6 })
    @Min(-90)
    @Max(90)
    latitude?: number;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 6 })
    @Min(-180)
    @Max(180)    
    longitude?: number;

    @IsOptional()
    @IsInt()
    @Min(1)
    capacity?: number;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    pricePerHour?: number;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(500)
    imageUrl?: string;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @IsArray()
    @ArrayUnique()
    @IsString({ each: true })
    @MaxLength(50, { each: true })
    keywords?: string[];
}