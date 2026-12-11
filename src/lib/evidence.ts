
/**
 * ORACLE SCREENER
 * Evidence Management — Version 1.0
 *
 * Supports automated, professional and community
 * evidence collection.
 */

export const EVIDENCE_CATEGORIES = [
  "team_transparency",
  "contract_security",
  "liquidity_conditions",
  "documentation_transparency",
  "community_accountability",
] as const;

export type EvidenceCategory =
  (typeof EVIDENCE_CATEGORIES)[number];

export const EVIDENCE_COLLECTION_METHODS = [
  "automated",
  "reviewer",
  "community",
  "developer",
] as const;

export type EvidenceCollectionMethod =
  (typeof EVIDENCE_COLLECTION_METHODS)[number];

export type EvidenceVerificationStatus =
  | "unverified"
  | "partially_verified"
  | "verified";

export type EvidenceReviewStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "disputed";

export const EVIDENCE_SOURCE_TYPES = [
  "blockchain_explorer",
  "dexscreener",
  "github",
  "official_website",
  "audit_report",
  "document",
  "community_report",
  "other",
] as const;

export type EvidenceSourceType =
  (typeof EVIDENCE_SOURCE_TYPES)[number];

export interface EvidenceRecord {
  id: string;
  projectId: string;

  title: string;
  description: string;

  category: EvidenceCategory;
  sourceType: EvidenceSourceType;
  collectionMethod: EvidenceCollectionMethod;

  sourceUrl: string | null;
  storagePath: string | null;

  submittedBy: string | null;

  collectedAt: string;
  createdAt: string;

  verificationStatus: EvidenceVerificationStatus;
  reviewStatus: EvidenceReviewStatus;

  verifiedBy: string | null;
  verifiedAt: string | null;

  sourceHash: string | null;
  notes: string | null;
}

export type EvidenceDraft = Omit<
  EvidenceRecord,
  | "id"
  | "createdAt"
  | "verificationStatus"
  | "reviewStatus"
  | "verifiedBy"
  | "verifiedAt"
  | "sourceHash"
>;

/**
 * Validate evidence before submission.
 * This is client-side validation only.
 * Backend validation and permissions are also required.
 */
export function validateEvidenceDraft(
  evidence: EvidenceDraft
): string[] {
  const errors: string[] = [];

  if (!evidence.projectId.trim()) {
    errors.push("A project ID is required.");
  }

  if (!evidence.title.trim()) {
    errors.push("An evidence title is required.");
  }

  if (!evidence.description.trim()) {
    errors.push("An evidence description is required.");
  }

  if (!EVIDENCE_CATEGORIES.includes(evidence.category)) {
    errors.push("Invalid evidence category.");
  }

  if (
    !EVIDENCE_SOURCE_TYPES.includes(evidence.sourceType)
  ) {
    errors.push("Invalid evidence source type.");
  }

  if (
    !EVIDENCE_COLLECTION_METHODS.includes(
      evidence.collectionMethod
    )
  ) {
    errors.push("Invalid evidence collection method.");
  }

  if (
    !evidence.collectedAt?.trim() ||
    !Number.isFinite(Date.parse(evidence.collectedAt))
  ) {
    errors.push("A valid collection date is required.");
  }

  const hasSourceUrl = Boolean(evidence.sourceUrl?.trim());
  const hasStoragePath = Boolean(
    evidence.storagePath?.trim()
  );

  if (!hasSourceUrl && !hasStoragePath) {
    errors.push(
      "Provide a source URL or an uploaded evidence file."
    );
  }

  if (hasSourceUrl && evidence.sourceUrl) {
    try {
      const url = new URL(evidence.sourceUrl.trim());

      if (
        url.protocol !== "https:" &&
        url.protocol !== "http:"
      ) {
        errors.push(
          "Evidence URLs must use HTTP or HTTPS."
        );
      }
    } catch {
      errors.push("The evidence source URL is invalid.");
    }
  }

  if (
    evidence.collectionMethod === "automated" &&
    !hasSourceUrl
  ) {
    errors.push(
      "Automated evidence must include its original source URL."
    );
  }

  if (
    evidence.collectionMethod === "community" &&
    !evidence.submittedBy?.trim()
  ) {
    errors.push(
      "Community submissions must identify their account."
    );
  }

  return errors;
}

/**
 * Evidence starts unverified and pending.
 * Only an authorized backend workflow may
 * change verification or review status.
 */
export const INITIAL_EVIDENCE_STATUS = {
  verificationStatus: "unverified",
  reviewStatus: "pending",
} as const;
