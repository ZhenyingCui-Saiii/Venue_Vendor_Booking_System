import { IsDateString, IsInt, Min } from "class-validator";


export class CreateFavouriteVenueDTO {
    @IsInt()
    @Min(1)
    rankOrder: number;
}