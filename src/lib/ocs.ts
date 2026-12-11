
/**
 * ORACLE SCREENER — Credibility Score Engine
 *
 * Professional Assessment: 75%
 * Community Assessment: 25%
 *
 * Team members and experts collaborate on ONE
 * professional assessment. They are not scored separately.
 */

export const OCS_WEIGHTS = {
  professional: 0.75,
  community: 0.25,
} as const;

export interface OCSInput {
  professional: {
    score: number | null;
    approved: boolean;
    evidenceSufficient: boolean;
  };

  community: {
    score: number | null;
    validRatings: number;
    minimumRatings: number;
    evidenceSufficient: boolean;
  };
}

export interface OCSResult {
  status: "PUBLISHED" | "UNRATED" | "INVALID";
  score: number | null;
  breakdown: {
    professional: number | null;
    professionalContribution: number | null;
    community: number | null;
    communityContribution: number | null;
  };
  reasons: string[];
}

function isValidScore(value: number | null): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
  );
}

export function calculateOCS(input: OCSInput): OCSResult {
  const reasons: string[] = [];

  const professional = input.professional;
  const community = input.community;

  // Validate the supplied data.
  if (
    !Number.isInteger(community.validRatings) ||
    community.validRatings < 0 ||
    !Number.isInteger(community.minimumRatings) ||
    community.minimumRatings < 1
  ) {
    return {
      status: "INVALID",
      score: null,
      breakdown: {
        professional: null,
        professionalContribution: null,
        community: null,
        communityContribution: null,
      },
      reasons: ["Invalid community rating requirements."],
    };
  }

  if (
    (professional.score !== null &&
      !isValidScore(professional.score)) ||
    (community.score !== null &&
      !isValidScore(community.score))
  ) {
    return {
      status: "INVALID",
      score: null,
      breakdown: {
        professional: null,
        professionalContribution: null,
        community: null,
        communityContribution: null,
      },
      reasons: ["Scores must be numbers between 0 and 100."],
    };
  }

  // Check professional assessment readiness.
  if (!isValidScore(professional.score)) {
    reasons.push("Professional assessment score is unavailable.");
  }

  if (!professional.approved) {
    reasons.push("Professional assessment requires ORACLE approval.");
  }

  if (!professional.evidenceSufficient) {
    reasons.push("Professional assessment needs sufficient evidence.");
  }

  // Check community assessment readiness.
  if (!isValidScore(community.score)) {
    reasons.push("Community assessment score is unavailable.");
  }

  if (community.validRatings < community.minimumRatings) {
    reasons.push("Minimum valid community ratings have not been reached.");
  }

  if (!community.evidenceSufficient) {
    reasons.push("Community assessment needs sufficient reliable data.");
  }

  // Never publish a partial or incomplete score.
  if (reasons.length > 0) {
    return {
      status: "UNRATED",
      score: null,
      breakdown: {
        professional: professional.score,
        professionalContribution: null,
        community: community.score,
        communityContribution: null,
      },
      reasons,
    };
  }

  // Calculate the official weighted score.
  const professionalContribution =
    professional.score! * OCS_WEIGHTS.professional;

  const communityContribution =
    community.score! * OCS_WEIGHTS.community;

  const finalScore = Number(
    (professionalContribution + communityContribution).toFixed(2)
  );

  return {
    status: "PUBLISHED",
    score: finalScore,
    breakdown: {
      professional: professional.score,
      professionalContribution: Number(
        professionalContribution.toFixed(2)
      ),
      community: community.score,
      communityContribution: Number(
        communityContribution.toFixed(2)
      ),
    },
    reasons: [],
  };
}
