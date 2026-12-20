
import { describe, it, expect } from "vitest";
import { validateAssessmentEvidence } from "./evidence-assessment";
import type { EvidenceRecord } from "./evidence";

const validRecord: EvidenceRecord = {
  id: "evidence-001",
  projectId: "project-001",
  title: "Verified contract source",
  description: "Contract source code verified on blockchain explorer.",
  category: "contract_security",
  sourceType: "blockchain_explorer",
  collectionMethod: "reviewer",
  sourceUrl: "https://etherscan.io",
  storagePath: null,
  submittedBy: "reviewer-001",
  collectedAt: "2026-12-01T10:00:00.000Z",
  createdAt: "2026-12-01T10:00:00.000Z",
  verificationStatus: "verified",
  reviewStatus: "accepted",
  verifiedBy: "reviewer-002",
  verifiedAt: "2026-12-02T10:00:00.000Z",
  sourceHash: null,
  notes: null,
};

const validInput = {
  projectId: "project-001",
  category: "contract_security" as const,
  evidenceIds: ["evidence-001"],
};

function withRecord(
  overrides: Partial<EvidenceRecord> = {}
): EvidenceRecord {
  return { ...validRecord, ...overrides };
}

describe("Evidence-to-assessment integrity", () => {
  it("accepts valid verified evidence", () => {
    const result = validateAssessmentEvidence(validInput, [validRecord]);

    expect(result.status).toBe("ELIGIBLE");
    expect(result.eligibleEvidenceIds).toEqual(["evidence-001"]);
    expect(result.rejectedEvidenceIds).toEqual([]);
  });

  it("accepts multiple valid evidence records", () => {
    const second = withRecord({ id: "evidence-002" });

    const result = validateAssessmentEvidence(
      {
        ...validInput,
        evidenceIds: ["evidence-001", "evidence-002"],
      },
      [validRecord, second]
    );

    expect(result.status).toBe("ELIGIBLE");
    expect(result.eligibleEvidenceIds).toEqual([
      "evidence-001",
      "evidence-002",
    ]);
    expect(result.rejectedEvidenceIds).toEqual([]);
  });

  it("rejects evidence from another project", () => {
    const result = validateAssessmentEvidence(validInput, [
      withRecord({ projectId: "project-002" }),
    ]);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.eligibleEvidenceIds).toEqual([]);
    expect(result.rejectedEvidenceIds).toContain("evidence-001");
  });

  it("rejects evidence from another category", () => {
    const result = validateAssessmentEvidence(validInput, [
      withRecord({ category: "team_transparency" }),
    ]);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.eligibleEvidenceIds).toEqual([]);
    expect(result.rejectedEvidenceIds).toContain("evidence-001");
  });

  it("rejects pending evidence", () => {
    const result = validateAssessmentEvidence(validInput, [
      withRecord({ reviewStatus: "pending" }),
    ]);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.rejectedEvidenceIds).toContain("evidence-001");
  });

  it("rejects rejected evidence", () => {
    const result = validateAssessmentEvidence(validInput, [
      withRecord({ reviewStatus: "rejected" }),
    ]);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.rejectedEvidenceIds).toContain("evidence-001");
  });

  it("rejects disputed evidence", () => {
    const result = validateAssessmentEvidence(validInput, [
      withRecord({ reviewStatus: "disputed" }),
    ]);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.rejectedEvidenceIds).toContain("evidence-001");
  });

  it("rejects unverified evidence", () => {
    const result = validateAssessmentEvidence(validInput, [
      withRecord({ verificationStatus: "unverified" }),
    ]);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.rejectedEvidenceIds).toContain("evidence-001");
  });

  it("rejects partially verified evidence", () => {
    const result = validateAssessmentEvidence(validInput, [
      withRecord({ verificationStatus: "partially_verified" }),
    ]);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.rejectedEvidenceIds).toContain("evidence-001");
  });

  it("rejects evidence without verification identity", () => {
    const result = validateAssessmentEvidence(validInput, [
      withRecord({ verifiedBy: null }),
    ]);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.rejectedEvidenceIds).toContain("evidence-001");
  });

  it("rejects evidence without verification date", () => {
    const result = validateAssessmentEvidence(validInput, [
      withRecord({ verifiedAt: null }),
    ]);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.rejectedEvidenceIds).toContain("evidence-001");
  });

  it("rejects nonexistent evidence", () => {
    const result = validateAssessmentEvidence(validInput, []);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.eligibleEvidenceIds).toEqual([]);
    expect(result.rejectedEvidenceIds).toContain("evidence-001");
  });

  it("rejects duplicate evidence IDs", () => {
    const result = validateAssessmentEvidence(
      {
        ...validInput,
        evidenceIds: ["evidence-001", "evidence-001"],
      },
      [validRecord]
    );

    expect(result.status).toBe("INVALID");
    expect(result.eligibleEvidenceIds).toEqual([]);
  });

  it("rejects missing evidence references", () => {
    const result = validateAssessmentEvidence(
      {
        ...validInput,
        evidenceIds: [],
      },
      [validRecord]
    );

    expect(result.status).toBe("INCOMPLETE");
    expect(result.eligibleEvidenceIds).toEqual([]);
  });

  it("handles mixed valid and invalid evidence", () => {
    const invalid = withRecord({
      id: "evidence-002",
      reviewStatus: "pending",
    });

    const result = validateAssessmentEvidence(
      {
        ...validInput,
        evidenceIds: ["evidence-001", "evidence-002"],
      },
      [validRecord, invalid]
    );

    expect(result.status).toBe("PARTIAL");
    expect(result.eligibleEvidenceIds).toEqual(["evidence-001"]);
    expect(result.rejectedEvidenceIds).toContain("evidence-002");
  });

  it("rejects mixed evidence when all-or-nothing validation is requested", () => {
    const invalid = withRecord({
      id: "evidence-002",
      reviewStatus: "pending",
    });

    const result = validateAssessmentEvidence(
      {
        ...validInput,
        evidenceIds: ["evidence-001", "evidence-002"],
      },
      [validRecord, invalid],
      { allOrNothing: true },
    );

    expect(result.status).toBe("INCOMPLETE");
    expect(result.eligibleEvidenceIds).toEqual([]);
    expect(result.rejectedEvidenceIds).toContain("evidence-002");
  });
});
