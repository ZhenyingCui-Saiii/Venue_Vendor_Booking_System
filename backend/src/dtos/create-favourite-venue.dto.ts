import { IsInt, Min } from "class-validator";

export class CreateFavouriteVenueDTO {
  @IsInt()
  @Min(1)
  venueId: number;

  @IsInt()
  @Min(1)
  rankOrder: number;
}
