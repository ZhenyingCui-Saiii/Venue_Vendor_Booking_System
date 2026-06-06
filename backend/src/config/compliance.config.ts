export const REQUIRED_COMPLIANCE_DOCUMENT_TYPES = [
  "drivers_license",
  "insurance_certificate",
] as const;

export const OPTIONAL_COMPLIANCE_DOCUMENT_TYPES = [
  "business_registration",
] as const;

export const ALL_COMPLIANCE_DOCUMENT_TYPES = [
  ...REQUIRED_COMPLIANCE_DOCUMENT_TYPES,
  ...OPTIONAL_COMPLIANCE_DOCUMENT_TYPES,
] as const;
