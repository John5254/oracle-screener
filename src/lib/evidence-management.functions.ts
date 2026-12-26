
import { createServerFn } from "@tanstack/react-start";
import { Timestamp } from "firebase-admin/firestore";

import {
  EVIDENCE_CATEGORIES,
  EVIDENCE_COLLECTION_METHODS,
  EVIDENCE_SOURCE_TYPES,
  validateEvidenceDraft,
  type EvidenceDraft,
  type EvidenceRecord,
} from "./evidence";

const ADMIN_ROLES = [
  "super_admin",
  "admin",
  "professional_reviewer",
  "evidence_moderator",
] as const;

type AdminRole = (typeof ADMIN_ROLES)[number];

function isAdminRole(value: unknown): value is AdminRole {
  return (
    typeof value === "string" &&
    ADMIN_ROLES.includes(value as AdminRole)
  );
}

async function verifyEvidenceAdmin(idToken: string) {
  const { getAdminAuth } = await import("./firebase-admin-auth");

  const adminAuth = getAdminAuth();

  const decodedToken = await adminAuth.verifyIdToken(
    idToken,
    true,
  );

  const role = decodedToken.oracleRole;

  if (!isAdminRole(role)) {
    throw new Error("Administrator access required.");
  }

  const requiresAdminClaim =
    role === "super_admin" || role === "admin";

  if (
    (requiresAdminClaim && decodedToken.admin !== true) ||
    (!requiresAdminClaim && decodedToken.admin === true)
  ) {
    throw new Error("Invalid administrator permissions.");
  }

  return {
    uid: decodedToken.uid,
    role,
  };
}

function safeString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function toIsoString(value: unknown): string | null {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "string") {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? null
      : date.toISOString();
  }

  return null;
}


export const submitEvidence = createServerFn({
  method: "POST",
})
  .validator((input: unknown) => {
    if (
      typeof input !== "object" ||
      input === null ||
      !("idToken" in input) ||
      typeof input.idToken !== "string" ||
      !input.idToken ||
      input.idToken.length > 10_000 ||
      !("evidence" in input) ||
      typeof input.evidence !== "object" ||
      input.evidence === null
    ) {
      throw new Error("Invalid evidence submission.");
    }

    return {
      idToken: input.idToken,
      evidence: input.evidence as EvidenceDraft,
    };
  })
  .handler(async ({ data }) => {
    const administrator = await verifyEvidenceAdmin(
      data.idToken,
    );

    const evidence = data.evidence;

    const errors = validateEvidenceDraft(evidence);

    if (errors.length > 0) {
      throw new Error(errors.join(" "));
    }

    const { getAdminDb } = await import("./firebase-admin");

    const db = getAdminDb();

    // Confirm that the referenced project actually exists.
    const project = await db
      .collection("project_submissions")
      .doc(evidence.projectId)
      .get();

    if (!project.exists) {
      throw new Error("Referenced project does not exist.");
    }

    const now = new Date();

    const evidenceRef = db
      .collection("project_evidence")
      .doc();

    const record: EvidenceRecord = {
      id: evidenceRef.id,
      projectId: evidence.projectId.trim(),

      title: evidence.title.trim(),
      description: evidence.description.trim(),

      category: evidence.category,
      sourceType: evidence.sourceType,
      collectionMethod: evidence.collectionMethod,

      sourceUrl: evidence.sourceUrl?.trim() || null,
      storagePath: evidence.storagePath?.trim() || null,

      // Identity is assigned by the authenticated backend.
      submittedBy: administrator.uid,

      collectedAt: new Date(evidence.collectedAt).toISOString(),
      createdAt: now.toISOString(),

      verificationStatus: "unverified",
      reviewStatus: "pending",

      verifiedBy: null,
      verifiedAt: null,

      sourceHash: null,
      notes: evidence.notes?.trim() || null,
    };

    await evidenceRef.set({
      ...record,
      collectedAt: Timestamp.fromDate(
        new Date(evidence.collectedAt),
      ),
      createdAt: Timestamp.fromDate(now),
    });

    return {
      ok: true as const,
      evidence: record,
    };
  });

export const listProjectEvidence = createServerFn({
  method: "POST",
})
  .validator((input: unknown) => {
    if (
      typeof input !== "object" ||
      input === null ||
      !("idToken" in input) ||
      typeof input.idToken !== "string" ||
      !input.idToken ||
      input.idToken.length > 10_000 ||
      !("projectId" in input) ||
      typeof input.projectId !== "string" ||
      !input.projectId.trim() ||
      input.projectId.length > 200
    ) {
      throw new Error("Invalid evidence request.");
    }

    return {
      idToken: input.idToken,
      projectId: input.projectId.trim(),
    };
  })
  .handler(async ({ data }) => {
    await verifyEvidenceAdmin(data.idToken);

    const { getAdminDb } = await import("./firebase-admin");

    const db = getAdminDb();

    const snapshot = await db
      .collection("project_evidence")
      .where("projectId", "==", data.projectId)
      .get();

    const records = snapshot.docs.map((document) => {
      const item = document.data();

      return {
        id: document.id,
        projectId: safeString(item.projectId),
        title: safeString(item.title),
        description: safeString(item.description),
        category: item.category,
        sourceType: item.sourceType,
        collectionMethod: item.collectionMethod,
        sourceUrl: safeString(item.sourceUrl) || null,
        storagePath: safeString(item.storagePath) || null,
        submittedBy: safeString(item.submittedBy) || null,
        collectedAt: toIsoString(item.collectedAt),
        createdAt: toIsoString(item.createdAt),
        verificationStatus: item.verificationStatus,
        reviewStatus: item.reviewStatus,
        verifiedBy: safeString(item.verifiedBy) || null,
        verifiedAt: toIsoString(item.verifiedAt),
        sourceHash: safeString(item.sourceHash) || null,
        notes: safeString(item.notes) || null,
      };
    });

    return {
      ok: true as const,
      evidence: records,
      total: records.length,
    };
  });

