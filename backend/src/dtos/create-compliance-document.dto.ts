import {
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
} from "class-validator";
import { ALL_COMPLIANCE_DOCUMENT_TYPES } from "../config/compliance.config";

export class CreateComplianceDocumentDTO {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  @IsIn([...ALL_COMPLIANCE_DOCUMENT_TYPES])
  documentType: string;
}
