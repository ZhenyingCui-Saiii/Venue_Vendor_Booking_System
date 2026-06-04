import { REQUIRED_COMPLIANCE_DOCUMENT_TYPES } from "../config/compliance.config";
import { ComplianceDocument } from "../entities/ComplianceDocument";

export function calculateComplianceScore(complianceDocuments: ComplianceDocument[]) {
  const requiredDocTypes = REQUIRED_COMPLIANCE_DOCUMENT_TYPES;

  if (requiredDocTypes.length <= 0) {
    return 100;
  }

  const uploadedDocumentTypes = new Set(
    complianceDocuments.map((doc) => doc.documentType),
  );

  const numUploadedRequiredDocs = requiredDocTypes.filter((requiredType) =>
    uploadedDocumentTypes.has(requiredType),
  ).length;

  return (numUploadedRequiredDocs / requiredDocTypes.length) * 100;
}