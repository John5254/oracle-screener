
import { describe, it, expect } from "vitest";
import {
  validateEvidenceDraft,
  INITIAL_EVIDENCE_STATUS,
  type EvidenceDraft,
} from "./evidence";

const validEvidence: EvidenceDraft = {
  projectId: "project-001",
  title: "Verified contract source code",
  description: "Public contract source code available for review.",
  category: "contract_security",
  sourceType: "blockchain_explorer",
  collectionMethod: "reviewer",
  sourceUrl: "https://etherscan.io",
  storagePath: null,
  submittedBy: "reviewer-001",
  collectedAt: new Date().toISOString(),
  notes: "Initial evidence submission",
};

describe("Evidence validation", () => {
  it("accepts valid evidence", () => {
    expect(validateEvidenceDraft(validEvidence)).toEqual([]);
  });

  it("rejects missing project ID", () => {
    expect(
      validateEvidenceDraft({ ...validEvidence, projectId: "" })
    ).toContain("A project ID is required.");
  });

  it("rejects missing title", () => {
    expect(
      validateEvidenceDraft({ ...validEvidence, title: "" })
    ).toContain("An evidence title is required.");
  });

  it("rejects invalid source URLs", () => {
    expect(
      validateEvidenceDraft({
        ...validEvidence,
        sourceUrl: "not-a-url",
      })
    ).toContain("The evidence source URL is invalid.");
  });

  it("requires a source for automated evidence", () => {
    const errors = validateEvidenceDraft({
      ...validEvidence,
      collectionMethod: "automated",
      sourceUrl: "",
      storagePath: null,
    });

    expect(errors).toContain(
      "Provide a source URL or an uploaded evidence file."
    );

    expect(errors).toContain(
      "Automated evidence must include its original source URL."
    );
  });

  it("requires submitter identity for community evidence", () => {
    expect(
      validateEvidenceDraft({
        ...validEvidence,
        collectionMethod: "community",
        submittedBy: "",
      })
    ).toContain("Community submissions must identify their account.");
  });

  it("starts evidence as unverified and pending review", () => {
    expect(INITIAL_EVIDENCE_STATUS).toEqual({
      verificationStatus: "unverified",
      reviewStatus: "pending",
    });
  });
});
