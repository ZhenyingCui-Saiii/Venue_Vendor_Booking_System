import { IsNotEmpty, IsString } from "class-validator";


export class CreateVendorCommentDTO {
    @IsString()
    @IsNotEmpty()
    text: string;
}