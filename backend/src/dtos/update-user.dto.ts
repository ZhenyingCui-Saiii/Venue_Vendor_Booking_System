import { IsOptional, IsPhoneNumber, IsString, IsUrl, MaxLength } from "class-validator";


export class UpdateUserDTO {
    @IsOptional()
    @IsString()
    @IsPhoneNumber()
    phone?: string;

    @IsOptional()
    @IsString()
    @IsUrl()
    avatarUrl?: string;

    @IsOptional()
    @IsString()
    bio?: string;
}