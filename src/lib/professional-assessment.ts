
/**
 * ORACLE SCREENER
 * Professional Assessment Engine — Methodology V1.0
 *
 * Five categories produce one Professional Assessment Score.
 * That score contributes 75% to the final OCS.
 */

export const METHODOLOGY_VERSION = "1.0";

export const PROFESSIONAL_CATEGORIES = [
  {
    id: "team_transparency",
    name: "Team Transparency",
    weight: 20,
    description:
      "Identity disclosures, leadership transparency, experience and accountability.",
    indicators: [
      { id: "identity_disclosure", name: "Identity and role disclosure", weight: 25 },
      { id: "professional_history", name: "Professional history verification", weight: 25 },
      { id: "relevant_experience", name: "Relevant experience and demonstrated work", weight: 20 },
      { id: "team_accountability", name: "Accountability and communication", weight: 20 },
      { id: "public_consistency", name: "Consistency of public representations", weight: 10 },
    ],
  },
  {
    id: "contract_security",
    name: "Smart Contract Security",
    weight: 25,
    description:
      "Contract risks, permissions, vulnerabilities and security review evidence.",
    indicators: [
      { id: "source_verification", name: "Contract source-code verification", weight: 20 },
      { id: "admin_permissions", name: "Administrative and privileged permissions", weight: 25 },
      { id: "security_audits", name: "Independent security audits", weight: 20 },
      { id: "vulnerability_remediation", name: "Vulnerability identification and remediation", weight: 20 },
      { id: "upgrade_controls", name: "Upgrade and deployment controls", weight: 15 },
    ],
  },
  {
    id: "liquidity_conditions",
    name: "Liquidity Conditions",
    weight: 20,
    description:
      "Liquidity depth, concentration, lock conditions and withdrawal risks.",
    indicators: [
      { id: "liquidity_depth", name: "Liquidity depth and market conditions", weight: 25 },
      { id: "liquidity_concentration", name: "Liquidity concentration", weight: 20 },
      { id: "liquidity_locks", name: "Locking or burning claims", weight: 20 },
      { id: "withdrawal_permissions", name: "Liquidity control and withdrawal permissions", weight: 20 },
      { id: "liquidity_stability", name: "Liquidity stability and abnormal activity", weight: 15 },
    ],
  },
  {
    id: "documentation_transparency",
    name: "Documentation and Transparency",
    weight: 15,
    description:
      "Quality, consistency and accessibility of project documentation and disclosures.",
    indicators: [
      { id: "documentation_quality", name: "Project documentation completeness", weight: 25 },
      { id: "tokenomics_disclosure", name: "Tokenomics and allocation disclosures", weight: 25 },
      { id: "roadmap_transparency", name: "Roadmap and delivery transparency", weight: 15 },
      { id: "technical_documentation", name: "Technical documentation", weight: 20 },
      { id: "risk_disclosures", name: "Risk and material information disclosures", weight: 15 },
    ],
  },
  {
    id: "community_accountability",
    name: "Community Accountability",
    weight: 20,
    description:
      "Communication, responsiveness, governance transparency and accountability.",
    indicators: [
      { id: "communication", name: "Public communication and responsiveness", weight: 25 },
      { id: "governance", name: "Governance transparency", weight: 20 },
      { id: "complaint_handling", name: "Complaint and issue handling", weight: 20 },
      { id: "commitment_tracking", name: "Public commitment tracking", weight: 20 },
      { id: "accountability_channels", name: "Accessibility of accountability channels", weight: 15 },
    ],
  },
] as const;

export type ProfessionalCategoryId =
  (typeof PROFESSIONAL_CATEGORIES)[number]["id"];

export type IndicatorId =
  (typeof PROFESSIONAL_CATEGORIES)[number]["indicators"][number]["id"];

export interface IndicatorAssessment {
  /** Integer from 0 to 5, or null when not assessed. */
  rating: number | null;

  /** IDs of accepted evidence records supporting this assessment. */
  evidenceIds: string[];

  /** Explanation of why this rating was assigned. */
  justification: string;

  /** Whether the evidence is sufficient to support a conclusion. */
  evidenceSufficient: boolean;
}

type CategoryDefinition = (typeof PROFESSIONAL_CATEGORIES)[number];

export type CategoryIndicatorInput<
  T extends CategoryDefinition = CategoryDefinition,
> = Partial<Record<T["indicators"][number]["id"], IndicatorAssessment>>;

export type ProfessionalAssessmentInput = Partial<{
  [C in CategoryDefinition as C["id"]]: CategoryIndicatorInput<C>;
}>;

export interface IndicatorBreakdown {
  indicatorId: string;
  name: string;
  weight: number;
  rating: number | null;
  contribution: number | null;
  evidenceIds: string[];
  justification: string;
}

export interface ProfessionalAssessmentResult {
  status: "READY" | "INCOMPLETE" | "INVALID";
  methodologyVersion: string;
  score: number | null;
  breakdown: {
    categoryId: ProfessionalCategoryId;
    name: string;
    weight: number;
    score: number | null;
    contribution: number | null;
    indicators: IndicatorBreakdown[];
  }[];
  reasons: string[];
}

function round(value: number): number {
  return Number(value.toFixed(2));
}

function isValidRating(rating: unknown): rating is number {
  return (
    typeof rating === "number" &&
    Number.isInteger(rating) &&
    rating >= 0 &&
    rating <= 5
  );
}

function isValidEvidenceList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string" && item.trim().length > 0)
  );
}

interface IndicatorValidation {
  valid: boolean;
  hasInvalidData: boolean;
  reasons: string[];
  rating: number | null;
  evidenceIds: string[];
  justification: string;
  contribution: number | null;
}

function validateIndicator(
  categoryName: string,
  indicator: { id: string; name: string; weight: number },
  assessment: IndicatorAssessment | undefined
): IndicatorValidation {
  const prefix = `${categoryName}: ${indicator.name}`;

  if (!assessment) {
    return {
      valid: false,
      hasInvalidData: false,
      reasons: [`${prefix} has not been assessed.`],
      rating: null,
      evidenceIds: [],
      justification: "",
      contribution: null,
    };
  }

  const { rating, evidenceIds, justification, evidenceSufficient } = assessment;
  const reasons: string[] = [];
  let hasInvalidData = false;

  if (rating !== null && !isValidRating(rating)) {
    hasInvalidData = true;
    reasons.push(`${prefix} has an invalid rating.`);
  }

  if (rating === null) {
    reasons.push(`${prefix} has not been scored.`);
  }

  if (!isValidEvidenceList(evidenceIds)) {
    hasInvalidData = true;
    reasons.push(`${prefix} has invalid evidence references.`);
  } else if (evidenceIds.length === 0) {
    reasons.push(`${prefix} requires supporting evidence.`);
  }

  if (typeof justification !== "string" || justification.trim().length === 0) {
    reasons.push(`${prefix} requires a written justification.`);
  }

  if (typeof evidenceSufficient !== "boolean") {
    hasInvalidData = true;
    reasons.push(`${prefix} has an invalid evidence status.`);
  } else if (!evidenceSufficient) {
    reasons.push(`${prefix} has insufficient evidence.`);
  }

  const valid =
    isValidRating(rating) &&
    isValidEvidenceList(evidenceIds) &&
    evidenceIds.length > 0 &&
    typeof justification === "string" &&
    justification.trim().length > 0 &&
    evidenceSufficient === true;

  return {
    valid,
    hasInvalidData,
    reasons,
    rating: isValidRating(rating) ? rating : null,
    evidenceIds: isValidEvidenceList(evidenceIds) ? [...evidenceIds] : [],
    justification:
      typeof justification === "string" ? justification.trim() : "",
    contribution: valid ? round((rating! / 5) * indicator.weight) : null,
  };
}

export function calculateProfessionalAssessment(
  input: ProfessionalAssessmentInput
): ProfessionalAssessmentResult {
  const reasons: string[] = [];
  let hasInvalidData = false;

  const breakdown = PROFESSIONAL_CATEGORIES.map((category) => {
    const categoryInput = input?.[category.id];
    let weightedRating = 0;
    let categoryComplete = true;

    const indicators = category.indicators.map((indicator) => {
      const result = validateIndicator(
        category.name,
        indicator,
        categoryInput?.[indicator.id]
      );

      if (result.hasInvalidData) hasInvalidData = true;
      if (!result.valid) categoryComplete = false;

      reasons.push(...result.reasons);

      if (result.valid && result.contribution !== null) {
        weightedRating += result.contribution;
      }

      return {
        indicatorId: indicator.id,
        name: indicator.name,
        weight: indicator.weight,
        rating: result.rating,
        contribution: result.contribution,
        evidenceIds: result.evidenceIds,
        justification: result.justification,
      };
    });

    const score = categoryComplete ? round(weightedRating) : null;

    return {
      categoryId: category.id,
      name: category.name,
      weight: category.weight,
      score,
      contribution:
        score === null ? null : round(score * (category.weight / 100)),
      indicators,
    };
  });

  if (hasInvalidData) {
    return {
      status: "INVALID",
      methodologyVersion: METHODOLOGY_VERSION,
      score: null,
      breakdown,
      reasons,
    };
  }

  if (reasons.length > 0) {
    return {
      status: "INCOMPLETE",
      methodologyVersion: METHODOLOGY_VERSION,
      score: null,
      breakdown,
      reasons,
    };
  }

  const score = round(
    breakdown.reduce(
      (total, category) => total + (category.contribution ?? 0),
      0
    )
  );

  return {
    status: "READY",
    methodologyVersion: METHODOLOGY_VERSION,
    score,
    breakdown,
    reasons: [],
  };
}
