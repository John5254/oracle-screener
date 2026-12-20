
import { describe, it, expect } from "vitest";

import {
  calculateProfessionalAssessment,
  PROFESSIONAL_CATEGORIES,
  METHODOLOGY_VERSION,
  type ProfessionalAssessmentInput,
  type IndicatorAssessment,
  type CategoryIndicatorInput,
  type IndicatorId,
} from "./professional-assessment";

import type { EvidenceRecord } from "./evidence";

const PROJECT_ID = "project-001";

function updateFirstRecord(records: EvidenceRecord[], updates: Partial<EvidenceRecord>): void {
  const firstRecord = records[0];
  if (!firstRecord) {
    throw new Error("Expected at least one test evidence record.");
  }
  records[0] = { ...firstRecord, ...updates };
}

function getIndicatorAssessment(
  categoryInput: CategoryIndicatorInput | undefined,
  indicatorId: IndicatorId,
): IndicatorAssessment | undefined {
  return categoryInput?.[indicatorId];
}

function createIndicatorAssessment(
  rating = 5,
  overrides: Partial<IndicatorAssessment> = {}
): IndicatorAssessment {
  return {
    rating,
    evidenceIds: ["evidence-1"],
    justification: "Valid assessment justification.",
    evidenceSufficient: true,
    ...overrides,
  };
}

function createCompleteAssessment(
  rating = 5
): ProfessionalAssessmentInput {
  const assessment = {} as ProfessionalAssessmentInput;

  for (const category of PROFESSIONAL_CATEGORIES) {
    const categoryInput: Record<string, IndicatorAssessment> = {};

    for (const indicator of category.indicators) {
      categoryInput[indicator.id] = createIndicatorAssessment(rating, {
        evidenceIds: [
          `evidence-${category.id}-${indicator.id}`,
        ],
        justification: `Assessment justification for ${indicator.id}.`,
      });
    }

    assessment[category.id] = categoryInput;
  }

  return assessment;
}

/**
 * Generates matching verified evidence records
 * for every evidence ID referenced by an assessment.
 *
 * Test fixture only. These records are not real
 * ORACLE evidence or actual reviewer approvals.
 */
function createVerifiedEvidenceRecords(
  assessment: ProfessionalAssessmentInput
): EvidenceRecord[] {
  const records: EvidenceRecord[] = [];

  for (const category of PROFESSIONAL_CATEGORIES) {
    const categoryInput: CategoryIndicatorInput | undefined =
      assessment[category.id];

    for (const indicator of category.indicators) {
      const indicatorAssessment = getIndicatorAssessment(categoryInput, indicator.id);

      if (!indicatorAssessment) continue;

      for (const evidenceId of indicatorAssessment.evidenceIds) {
        records.push({
          id: evidenceId,
          projectId: PROJECT_ID,
          title: `Test evidence for ${indicator.name}`,
          description: "Test fixture for assessment validation.",
          category: category.id,
          sourceType: "blockchain_explorer",
          collectionMethod: "reviewer",
          sourceUrl: "https://etherscan.io",
          storagePath: null,
          submittedBy: "test-reviewer",
          collectedAt: "2026-12-01T10:00:00.000Z",
          createdAt: "2026-12-01T10:00:00.000Z",
          verificationStatus: "verified",
          reviewStatus: "accepted",
          verifiedBy: "test-verifier",
          verifiedAt: "2026-12-02T10:00:00.000Z",
          sourceHash: null,
          notes: "Automated test fixture.",
        });
      }
    }
  }

  return records;
}

/**
 * Runs the professional assessment with matching
 * test evidence records.
 */
function runAssessment(
  assessment: ProfessionalAssessmentInput,
  evidenceRecords?: EvidenceRecord[]
) {
  return calculateProfessionalAssessment(
    PROJECT_ID,
    assessment,
    evidenceRecords ?? createVerifiedEvidenceRecords(assessment)
  );
}

describe("Professional assessment engine", () => {
  it("calculates 100 when every indicator receives 5", () => {
    const result = runAssessment(createCompleteAssessment(5));

    expect(result.status).toBe("READY");
    expect(result.score).toBe(100);
    expect(result.reasons).toEqual([]);
  });

  it("calculates 0 when every indicator receives 0 with sufficient evidence", () => {
    const result = runAssessment(createCompleteAssessment(0));

    expect(result.status).toBe("READY");
    expect(result.score).toBe(0);
    expect(result.reasons).toEqual([]);
  });

  it("calculates a mid-range score correctly", () => {
    const result = runAssessment(createCompleteAssessment(3));

    expect(result.status).toBe("READY");
    expect(result.score).toBe(60);
  });

  it("returns INCOMPLETE when an indicator is missing", () => {
    const assessment = createCompleteAssessment();

    delete assessment.team_transparency?.identity_disclosure;

    const result = runAssessment(assessment);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
    expect(result.reasons.length).toBeGreaterThan(0);
  });

  it("returns INCOMPLETE when evidence is insufficient", () => {
    const assessment = createCompleteAssessment();

    assessment.team_transparency!.identity_disclosure!.evidenceSufficient =
      false;

    const result = runAssessment(assessment);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("returns INCOMPLETE when an indicator has no evidence IDs", () => {
    const assessment = createCompleteAssessment();

    assessment.team_transparency!.identity_disclosure!.evidenceIds = [];

    const result = runAssessment(assessment);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("returns INCOMPLETE when justification is missing", () => {
    const assessment = createCompleteAssessment();

    assessment.team_transparency!.identity_disclosure!.justification = "   ";

    const result = runAssessment(assessment);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("returns INVALID when a rating exceeds 5", () => {
    const assessment = createCompleteAssessment();

    assessment.team_transparency!.identity_disclosure!.rating = 6;

    const result = runAssessment(assessment);

    expect(result.status).toBe("INVALID");
    expect(result.score).toBeNull();
  });

  it("returns INVALID when a rating is negative", () => {
    const assessment = createCompleteAssessment();

    assessment.team_transparency!.identity_disclosure!.rating = -1;

    const result = runAssessment(assessment);

    expect(result.status).toBe("INVALID");
    expect(result.score).toBeNull();
  });

  it("returns INVALID when a rating is not an integer", () => {
    const assessment = createCompleteAssessment();

    assessment.team_transparency!.identity_disclosure!.rating = 3.5;

    const result = runAssessment(assessment);

    expect(result.status).toBe("INVALID");
    expect(result.score).toBeNull();
  });

  it("includes the methodology version", () => {
    const result = runAssessment(createCompleteAssessment());

    expect(result.methodologyVersion).toBe(METHODOLOGY_VERSION);
  });

  it("uses category weights that total 100", () => {
    const totalWeight = PROFESSIONAL_CATEGORIES.reduce(
      (total, category) => total + category.weight,
      0
    );

    expect(totalWeight).toBe(100);
  });

  it("uses indicator weights that total 100 within every category", () => {
    for (const category of PROFESSIONAL_CATEGORIES) {
      const totalWeight = category.indicators.reduce(
        (total, indicator) => total + indicator.weight,
        0
      );

      expect(totalWeight).toBe(100);
    }
  });

  it("produces a breakdown for every category", () => {
    const result = runAssessment(createCompleteAssessment());

    expect(result.breakdown).toHaveLength(
      PROFESSIONAL_CATEGORIES.length
    );

    for (const category of result.breakdown) {
      expect(category.score).toBe(100);
      expect(category.contribution).toBe(category.weight);
      expect(category.indicators.length).toBeGreaterThan(0);
    }
  });

  it("rejects evidence belonging to another project", () => {
    const assessment = createCompleteAssessment();

    const records = createVerifiedEvidenceRecords(assessment).map(
      (record) => ({
        ...record,
        projectId: "another-project",
      })
    );

    const result = runAssessment(assessment, records);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("rejects evidence belonging to another category", () => {
    const assessment = createCompleteAssessment();

    const records = createVerifiedEvidenceRecords(assessment);

    updateFirstRecord(records, {
      category: "contract_security",
    });

    const result = runAssessment(assessment, records);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("rejects pending evidence", () => {
    const assessment = createCompleteAssessment();

    const records = createVerifiedEvidenceRecords(assessment);

    updateFirstRecord(records, {
      reviewStatus: "pending",
    });

    const result = runAssessment(assessment, records);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("rejects unverified evidence", () => {
    const assessment = createCompleteAssessment();

    const records = createVerifiedEvidenceRecords(assessment);

    updateFirstRecord(records, {
      verificationStatus: "unverified",
    });

    const result = runAssessment(assessment, records);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("rejects evidence without verification details", () => {
    const assessment = createCompleteAssessment();

    const records = createVerifiedEvidenceRecords(assessment);

    updateFirstRecord(records, {
      verifiedBy: null,
    });

    const result = runAssessment(assessment, records);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("rejects nonexistent evidence references", () => {
    const assessment = createCompleteAssessment();

    const result = runAssessment(assessment, []);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("returns INVALID when project ID is missing", () => {
    const assessment = createCompleteAssessment();

    const result = calculateProfessionalAssessment(
      "",
      assessment,
      createVerifiedEvidenceRecords(assessment)
    );

    expect(result.status).toBe("INVALID");
    expect(result.score).toBeNull();
  });
});
