
/**
 * ORACLE SCREENER
 * Professional Assessment Methodology — Version 1.0
 *
 * ORACLE team members and experts collaborate on ONE
 * professional assessment.
 *
 * These five categories produce a score out of 100.
 * The resulting score contributes 75% to the final OCS.
 */

export const PROFESSIONAL_CATEGORIES = [
  {
    id: "team_transparency",
    name: "Team Transparency",
    weight: 20,
    description:
      "Identity disclosures, leadership transparency, experience and accountability.",
    evidenceExamples: [
      "Public team profiles",
      "Professional history",
      "Leadership disclosures",
      "Accountability records",
    ],
  },
  {
    id: "contract_security",
    name: "Smart Contract Security",
    weight: 25,
    description:
      "Contract risks, permissions, vulnerabilities and security review evidence.",
    evidenceExamples: [
      "Contract source code",
      "Independent audit reports",
      "Admin and upgrade permissions",
      "Known vulnerability disclosures",
    ],
  },
  {
    id: "liquidity_conditions",
    name: "Liquidity Conditions",
    weight: 20,
    description:
      "Liquidity depth, concentration, lock conditions and withdrawal risks.",
    evidenceExamples: [
      "Liquidity pool data",
      "Liquidity lock evidence",
      "Token holder concentration",
      "Liquidity ownership disclosures",
    ],
  },
  {
    id: "documentation_transparency",
    name: "Documentation and Transparency",
    weight: 15,
    description:
      "Quality, consistency and accessibility of project documentation and disclosures.",
    evidenceExamples: [
      "Whitepaper or project documentation",
      "Tokenomics disclosures",
      "Roadmap updates",
      "Public announcements",
    ],
  },
  {
    id: "community_accountability",
    name: "Community Accountability",
    weight: 20,
    description:
      "Communication, responsiveness, governance transparency and accountability.",
    evidenceExamples: [
      "Official communication channels",
      "Responses to community concerns",
      "Governance disclosures",
      "Public issue resolution",
    ],
  },
] as const;

export type ProfessionalCategoryId =
  (typeof PROFESSIONAL_CATEGORIES)[number]["id"];

export interface CategoryAssessment {
  score: number | null;
  evidenceSufficient: boolean;
}

export type ProfessionalAssessmentInput = Record<
  ProfessionalCategoryId,
  CategoryAssessment
>;

export interface ProfessionalAssessmentResult {
  status: "READY" | "INCOMPLETE" | "INVALID";
  score: number | null;
  breakdown: {
    categoryId: ProfessionalCategoryId;
    name: string;
    weight: number;
    score: number | null;
    contribution: number | null;
  }[];
  reasons: string[];
}

function validScore(score: number | null): score is number {
  return (
    typeof score === "number" &&
    Number.isFinite(score) &&
    score >= 0 &&
    score <= 100
  );
}

export function calculateProfessionalAssessment(
  input: ProfessionalAssessmentInput
): ProfessionalAssessmentResult {
  const reasons: string[] = [];
  let hasInvalidScore = false;

  const breakdown = PROFESSIONAL_CATEGORIES.map((category) => {
    const assessment = input[category.id];

    if (!assessment) {
      reasons.push(`${category.name} assessment is missing.`);
      return {
        categoryId: category.id,
        name: category.name,
        weight: category.weight,
        score: null,
        contribution: null,
      };
    }

    const { score, evidenceSufficient } = assessment;

    // Case 1: null → not yet assessed
    if (score === null) {
      reasons.push(`${category.name} has not been assessed.`);
      return {
        categoryId: category.id,
        name: category.name,
        weight: category.weight,
        score: null,
        contribution: null,
      };
    }

    // Case 2: present but invalid
    if (!validScore(score)) {
      hasInvalidScore = true;
      reasons.push(`${category.name} has an invalid score.`);
      return {
        categoryId: category.id,
        name: category.name,
        weight: category.weight,
        score,
        contribution: null,
      };
    }

    // Case 3: valid score but insufficient evidence
    if (!evidenceSufficient) {
      reasons.push(
        `${category.name} requires sufficient supporting evidence.`
      );
      return {
        categoryId: category.id,
        name: category.name,
        weight: category.weight,
        score,
        contribution: null,
      };
    }

    // Case 4: fully valid
    return {
      categoryId: category.id,
      name: category.name,
      weight: category.weight,
      score,
      contribution: Number(
        (score * (category.weight / 100)).toFixed(2)
      ),
    };
  });

  // Invalid numeric values must never produce a score
  if (hasInvalidScore) {
    return {
      status: "INVALID",
      score: null,
      breakdown,
      reasons,
    };
  }

  if (reasons.length > 0) {
    return {
      status: "INCOMPLETE",
      score: null,
      breakdown,
      reasons,
    };
  }

  const score = Number(
    breakdown
      .reduce((total, item) => total + (item.contribution ?? 0), 0)
      .toFixed(2)
  );

  return {
    status: "READY",
    score,
    breakdown,
    reasons: [],
  };
}
