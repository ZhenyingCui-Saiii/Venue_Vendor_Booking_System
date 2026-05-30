import { IsBoolean, IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from "class-validator";


export class CreateComplianceDocumentDTO {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    documentType: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    fileName: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    mimeType: string;

    @IsInt()
    @Min(1)
    sizeBytes: number;

    fileData: Buffer;

    @IsInt()
    @Min(0)
    @Max(100)
    score: number;

    @IsBoolean()
    required: boolean;
}