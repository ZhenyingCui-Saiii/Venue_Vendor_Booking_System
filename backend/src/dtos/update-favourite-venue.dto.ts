import { IsInt, Min } from "class-validator";


export class UpdateFavouriteVenueDTO {
    @IsInt()
    @Min(1)
    rankOrder: number;
}