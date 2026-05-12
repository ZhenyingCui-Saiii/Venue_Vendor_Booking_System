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
    hirer: hirerId.toString(),
    type: template.type,
    docName: template.docName,
    required: template.required,
    uploadedAt: "",
    verified: false,
    score: 0,
  }));
}
