import { REQUIRED_COMPLIANCE_DOCUMENT_TYPES } from "../config/compliance.config";
import { ComplianceDocument } from "../entities/ComplianceDocument";

export function calculateComplianceScore(complianceDocuments: (ComplianceDocument | null)[]) {
  if (complianceDocuments === null) {
    return 0;
  }
  
  const requiredDocTypes = REQUIRED_COMPLIANCE_DOCUMENT_TYPES;

  if (requiredDocTypes.length <= 0) {
    return 100;
  }

  const uploadedDocumentTypes = new Set(
    complianceDocuments.map((doc) => doc!.documentType),
  );

  const numUploadedRequiredDocs = requiredDocTypes.filter((requiredType) =>
    uploadedDocumentTypes.has(requiredType),
  ).length;

  return (numUploadedRequiredDocs / requiredDocTypes.length) * 100;
}

export function toSafeComplianceDocument(doc: ComplianceDocument) {
  return {
    id: doc.id,
    hirerId: doc.hirer.id,
    documentType: doc.documentType,
    fileName: doc.fileName,
    mimeType: doc.mimeType,
    sizeBytes: doc.sizeBytes,
    uploadedAt: doc.uploadedAt,
  }
}

export function validateDocumentType(doc: File): ComplianceDocument {
  //TODO
  return new ComplianceDocument();
}