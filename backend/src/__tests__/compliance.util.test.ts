import { calculateComplianceScore } from "../utils/compliance.util";
import { ComplianceDocument } from "../entities/ComplianceDocument";

describe("compliance utils", () => {
  // Missing docs means no score and blocks venue access
  it("returns 0 when no required documents are uploaded", () => {
    expect(calculateComplianceScore([] as ComplianceDocument[])).toBe(0);
  });
});
