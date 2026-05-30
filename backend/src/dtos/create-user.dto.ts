import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsPhoneNumber, IsString, MaxLength } from "class-validator";


export class CreateUserDTO {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    firstName: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    lastName: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    @IsEmail()
    email: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    passwordHash: string;

    @IsOptional()
    @IsString()
    @MaxLength(20)
    @IsPhoneNumber()
    phone: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    @IsIn(['hirer', 'vendor', 'admin'])
    role: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    @IsUrl()
    avatarUrl?: string;

    @IsOptional()
    @IsString()
    bio?: string;
}