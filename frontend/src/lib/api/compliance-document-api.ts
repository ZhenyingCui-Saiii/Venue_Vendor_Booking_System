import { ComplianceDoc } from "../common-datatypes";
import { apiDownload, apiRequest } from "./api-base";

// Response type for compliance doc api request
type ComplianceDocumentsResponse = {
  complianceScore: number;
  documents: ComplianceDoc[];
};

// Define compliance doc api
export const complianceApi = {
  // Get compliance documents for hirers
  getMine() {
    return apiRequest<ComplianceDocumentsResponse>("/compliance-documents", {
      auth: true,
    });
  },

  // Upload compliance document for hirers
  upload(documentType: string, file: File) {
    const formData = new FormData();
    formData.append("documentType", documentType);
    formData.append("file", file);

    return apiRequest<ComplianceDoc>("/compliance-documents", {
      method: "POST",
      auth: true,
      body: formData,
    });
  },

  // Remove compliance doc for hirers
  remove(documentId: number) {
    return apiRequest<void>(`/compliance-documents/${documentId}`, {
      method: "DELETE",
      auth: true,
    });
  },

  // Download compliance doc for hirers
  download(documentId: number) {
    return apiDownload(`/compliance-documents/${documentId}/download`);
  },
};
