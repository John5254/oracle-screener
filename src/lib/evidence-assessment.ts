
/**
 * ORACLE SCREENER
 * Evidence-to-Assessment Integrity
 * Version 1.1
 *
 * Application-level validation that decides whether evidence records
 * are eligible to support an official professional assessment.
 *
 * Trusted backend verification is still required.
 */

import type {
  EvidenceRecord,
  EvidenceCategory,
} from "./evidence";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface EvidenceAssessmentInput {
  /** Project the assessment belongs to */
  projectId: string;
  /** Category the evidence must match */
  category: EvidenceCategory;
  /** Candidate evidence IDs (order is preserved in the result) */
  evidenceIds: string[];
}

export type EvidenceEligibilityStatus =
  | "ELIGIBLE"      // every requested ID is usable
  | "PARTIAL"       // some usable, some rejected
  | "INCOMPLETE"    // nothing usable (or empty request)
  | "INVALID";      // malformed input – do not proceed

export interface EvidenceEligibilityResult {
  status: EvidenceEligibilityStatus;
  /** IDs that passed every check (same order as input) */
  eligibleEvidenceIds: string[];
  /** IDs that failed (same order as input) */
  rejectedEvidenceIds: string[];
  /** Human-readable reasons (one or more per rejected ID + input errors) */
  reasons: string[];
}

export interface ValidateOptions {
  /**
   * When true, any single rejection causes the whole set to be treated
   * as incomplete (no eligible IDs are returned).
   * Default: false (partial success is allowed).
   */
  allOrNothing?: boolean;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function hasUniqueIds(ids: string[]): boolean {
  return new Set(ids).size === ids.length;
}

// ---------------------------------------------------------------------------
// Main validator
// ---------------------------------------------------------------------------

/**
 * Validates that the supplied evidence IDs are eligible to support
 * an assessment for the given project + category.
 *
 * Pure function – no side effects.
 */
export function validateAssessmentEvidence(
  input: EvidenceAssessmentInput,
  evidenceRecords: EvidenceRecord[],
  options: ValidateOptions = {}
): EvidenceEligibilityResult {
  const { allOrNothing = false } = options;

  const eligibleEvidenceIds: string[] = [];
  const rejectedEvidenceIds: string[] = [];
  const reasons: string[] = [];

  // ----- 1. Input shape validation (hard failures) -----
  if (!isNonEmptyString(input?.projectId)) {
    return {
      status: "INVALID",
      eligibleEvidenceIds: [],
      rejectedEvidenceIds: [],
      reasons: ["A valid project ID is required."],
    };
  }

  if (input.category == null) {
    return {
      status: "INVALID",
      eligibleEvidenceIds: [],
      rejectedEvidenceIds: [],
      reasons: ["A valid evidence category is required."],
    };
  }

  if (!Array.isArray(input.evidenceIds)) {
    return {
      status: "INVALID",
      eligibleEvidenceIds: [],
      rejectedEvidenceIds: [],
      reasons: ["Evidence IDs must be provided as an array."],
    };
  }

  if (input.evidenceIds.length === 0) {
    return {
      status: "INCOMPLETE",
      eligibleEvidenceIds: [],
      rejectedEvidenceIds: [],
      reasons: ["At least one evidence record is required."],
    };
  }

  if (input.evidenceIds.some((id) => !isNonEmptyString(id))) {
    return {
      status: "INVALID",
      eligibleEvidenceIds: [],
      rejectedEvidenceIds: [],
      reasons: ["Evidence IDs must be valid non-empty strings."],
    };
  }

  if (!hasUniqueIds(input.evidenceIds)) {
    return {
      status: "INVALID",
      eligibleEvidenceIds: [],
      rejectedEvidenceIds: [],
      reasons: ["Duplicate evidence IDs are not allowed."],
    };
  }

  if (!Array.isArray(evidenceRecords)) {
    return {
      status: "INVALID",
      eligibleEvidenceIds: [],
      rejectedEvidenceIds: [],
      reasons: ["Evidence records must be provided as an array."],
    };
  }

  // ----- 2. Build lookup -----
  const recordsById = new Map<string, EvidenceRecord>();
  for (const record of evidenceRecords) {
    if (record?.id) {
      recordsById.set(record.id, record);
    }
  }

  // ----- 3. Per-evidence checks (preserve input order) -----
  for (const evidenceId of input.evidenceIds) {
    const record = recordsById.get(evidenceId);

    if (!record) {
      rejectedEvidenceIds.push(evidenceId);
      reasons.push(`Evidence record ${evidenceId} does not exist.`);
      continue;
    }

    if (record.projectId !== input.projectId) {
      rejectedEvidenceIds.push(evidenceId);
      reasons.push(
        `Evidence record ${evidenceId} belongs to another project.`
      );
      continue;
    }

    if (record.category !== input.category) {
      rejectedEvidenceIds.push(evidenceId);
      reasons.push(
        `Evidence record ${evidenceId} belongs to another category.`
      );
      continue;
    }

    if (record.reviewStatus !== "accepted") {
      rejectedEvidenceIds.push(evidenceId);
      reasons.push(
        `Evidence record ${evidenceId} has not been accepted.`
      );
      continue;
    }

    if (record.verificationStatus !== "verified") {
      rejectedEvidenceIds.push(evidenceId);
      reasons.push(
        `Evidence record ${evidenceId} has not been verified.`
      );
      continue;
    }

    // Extra integrity: verified records must carry verification metadata
    if (!isNonEmptyString(record.verifiedBy) || !record.verifiedAt) {
      rejectedEvidenceIds.push(evidenceId);
      reasons.push(
        `Evidence record ${evidenceId} lacks verification details.`
      );
      continue;
    }

    eligibleEvidenceIds.push(evidenceId);
  }

  // ----- 4. Decide final status -----
  if (allOrNothing && rejectedEvidenceIds.length > 0) {
    return {
      status: "INCOMPLETE",
      eligibleEvidenceIds: [],          // wipe partial results
      rejectedEvidenceIds,
      reasons,
    };
  }

  if (eligibleEvidenceIds.length === 0) {
    return {
      status: "INCOMPLETE",
      eligibleEvidenceIds,
      rejectedEvidenceIds,
      reasons,
    };
  }

  if (rejectedEvidenceIds.length > 0) {
    return {
      status: "PARTIAL",
      eligibleEvidenceIds,
      rejectedEvidenceIds,
      reasons,
    };
  }

  return {
    status: "ELIGIBLE",
    eligibleEvidenceIds,
    rejectedEvidenceIds,
    reasons: [],                       // clean success – no noise
  };
}
