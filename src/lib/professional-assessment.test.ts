
import { describe, it, expect } from "vitest";
import {
  calculateProfessionalAssessment,
  PROFESSIONAL_CATEGORIES,
  METHODOLOGY_VERSION,
  type ProfessionalAssessmentInput,
  type IndicatorAssessment,
} from "./professional-assessment";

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
        evidenceIds: [`evidence-${category.id}-${indicator.id}`],
        justification: `Assessment justification for ${indicator.id}.`,
      });
    }

    assessment[category.id] = categoryInput;
  }

  return assessment;
}

describe("Professional assessment engine", () => {
  it("calculates 100 when every indicator receives 5", () => {
    const result = calculateProfessionalAssessment(createCompleteAssessment(5));

    expect(result.status).toBe("READY");
    expect(result.score).toBe(100);
    expect(result.reasons).toEqual([]);
  });

  it("calculates 0 when every indicator receives 0 with sufficient evidence", () => {
    const result = calculateProfessionalAssessment(createCompleteAssessment(0));

    expect(result.status).toBe("READY");
    expect(result.score).toBe(0);
    expect(result.reasons).toEqual([]);
  });

  it("calculates a mid-range score correctly", () => {
    const result = calculateProfessionalAssessment(createCompleteAssessment(3));

    expect(result.status).toBe("READY");
    expect(result.score).toBe(60); // 3/5 = 0.6 → 60
  });

  it("returns INCOMPLETE when an indicator is missing", () => {
    const assessment = createCompleteAssessment();
    delete assessment.team_transparency?.identity_disclosure;

    const result = calculateProfessionalAssessment(assessment);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
    expect(result.reasons.length).toBeGreaterThan(0);
  });

  it("returns INCOMPLETE when evidence is insufficient", () => {
    const assessment = createCompleteAssessment();
    assessment.team_transparency!.identity_disclosure!.evidenceSufficient = false;

    const result = calculateProfessionalAssessment(assessment);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("returns INCOMPLETE when an indicator has no evidence IDs", () => {
    const assessment = createCompleteAssessment();
    assessment.team_transparency!.identity_disclosure!.evidenceIds = [];

    const result = calculateProfessionalAssessment(assessment);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("returns INCOMPLETE when justification is missing", () => {
    const assessment = createCompleteAssessment();
    assessment.team_transparency!.identity_disclosure!.justification = "   ";

    const result = calculateProfessionalAssessment(assessment);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.score).toBeNull();
  });

  it("returns INVALID when a rating exceeds 5", () => {
    const assessment = createCompleteAssessment();
    assessment.team_transparency!.identity_disclosure!.rating = 6;

    const result = calculateProfessionalAssessment(assessment);

    expect(result.status).toBe("INVALID");
    expect(result.score).toBeNull();
  });

  it("returns INVALID when a rating is negative", () => {
    const assessment = createCompleteAssessment();
    assessment.team_transparency!.identity_disclosure!.rating = -1;

    const result = calculateProfessionalAssessment(assessment);

    expect(result.status).toBe("INVALID");
    expect(result.score).toBeNull();
  });

  it("returns INVALID when a rating is not an integer", () => {
    const assessment = createCompleteAssessment();
    assessment.team_transparency!.identity_disclosure!.rating = 3.5;

    const result = calculateProfessionalAssessment(assessment);

    expect(result.status).toBe("INVALID");
    expect(result.score).toBeNull();
  });

  it("includes the methodology version", () => {
    const result = calculateProfessionalAssessment(createCompleteAssessment());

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
    const result = calculateProfessionalAssessment(createCompleteAssessment());

    expect(result.breakdown).toHaveLength(PROFESSIONAL_CATEGORIES.length);

    for (const category of result.breakdown) {
      expect(category.score).toBe(100);
      expect(category.contribution).toBe(category.weight);
      expect(category.indicators.length).toBeGreaterThan(0);
    }
  });
});
