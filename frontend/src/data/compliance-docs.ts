/*
import { ComplianceDoc } from "@/lib/common-datatypes";

// Templates for hirer compliance docs
export const complianceDocTemplates = [
  { type: "Photo ID", docName: "Driver Licence or Passport", required: false },
  {
    type: "Public Liability Insurance",
    docName: "Insurance Certificate",
    required: false,
  },
  {
    type: "Proof of Address",
    docName: "Utility Bill or Bank Statement",
    required: false,
  },
];

// Generates template compliance docs for each hirer
export function createInitialComplianceDocs(hirerId: number): ComplianceDoc[] {
  return complianceDocTemplates.map((template, index) => ({
    id: index + 1,
    hirerId: hirerId,
    documentType: template.type,
    fileName: template.docName,
    mimeType: "",
    sizeBytes: 0,
    required: template.required,
    uploadedAt: "",
    verified: false,
    score: 0,
  }));
}
*/