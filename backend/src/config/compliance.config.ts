export const REQUIRED_COMPLIANCE_DOCUMENTS = [
  { documentType: "drivers_license", label: "Driver's license", required: true },
  { documentType: "insurance_certificate", label: "Insurance certificate", required: true },
] as const;

export const OPTIONAL_COMPLIANCE_DOCUMENTS = [
  { documentType: "business_registration", label: "Business registration", required: false },
] as const;

export const OPTIONAL_COMPLIANCE_DOCUMENT_TYPES = 
  OPTIONAL_COMPLIANCE_DOCUMENTS.map((doc) => doc.documentType);

export const REQUIRED_COMPLIANCE_DOCUMENT_TYPES =
  REQUIRED_COMPLIANCE_DOCUMENTS.map((doc) => doc.documentType);


export const ALL_COMPLIANCE_DOCUMENTS = [
  ...REQUIRED_COMPLIANCE_DOCUMENTS,
  ...OPTIONAL_COMPLIANCE_DOCUMENTS,
] as const;

export const ALL_COMPLIANCE_DOCUMENT_TYPES = 
  ALL_COMPLIANCE_DOCUMENTS.map((doc) => doc.documentType);
