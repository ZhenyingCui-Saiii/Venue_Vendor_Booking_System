import {
  IsNotEmpty,
  IsString,
  MaxLength,
} from "class-validator";

export class CreateComplianceDocumentDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  documentType: string;
}
