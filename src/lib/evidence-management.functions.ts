import { createServerFn } from "@tanstack/react-start";

import {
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
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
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

// SUBMIT EVIDENCE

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

    const [
      { getAdminDb },
      { Timestamp },
    ] = await Promise.all([
      import("./firebase-admin"),
      import("firebase-admin/firestore"),
    ]);

    const db = getAdminDb();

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

// LIST PROJECT EVIDENCE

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

        // Moderation details
        reviewStatus: item.reviewStatus,
        reviewedBy: safeString(item.reviewedBy) || null,
        reviewedAt: toIsoString(item.reviewedAt),
        reviewReason: safeString(item.reviewReason) || null,

        // Verification details
        verificationStatus: item.verificationStatus,
        verifiedBy: safeString(item.verifiedBy) || null,
        verifiedAt: toIsoString(item.verifiedAt),
        verificationReason:
          safeString(item.verificationReason) || null,

        sourceHash: safeString(item.sourceHash) || null,
        notes: safeString(item.notes) || null,
        updatedAt: toIsoString(item.updatedAt),
      };
    });

    return {
      ok: true as const,
      evidence: records,
      total: records.length,
    };
  });

// MODERATE EVIDENCE

export const moderateEvidence = createServerFn({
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
      !("evidenceId" in input) ||
      typeof input.evidenceId !== "string" ||
      !input.evidenceId.trim() ||
      input.evidenceId.length > 200 ||
      !("decision" in input) ||
      !["accepted", "rejected", "disputed"].includes(
        String(input.decision),
      ) ||
      !("reason" in input) ||
      typeof input.reason !== "string" ||
      input.reason.trim().length > 2000
    ) {
      throw new Error("Invalid evidence moderation request.");
    }

    const decision = input.decision as
      | "accepted"
      | "rejected"
      | "disputed";

    const reason = input.reason.trim();

    if (decision !== "accepted" && !reason) {
      throw new Error("A reason is required for this decision.");
    }

    return {
      idToken: input.idToken,
      evidenceId: input.evidenceId.trim(),
      decision,
      reason,
    };
  })
  .handler(async ({ data }) => {
    const reviewer = await verifyEvidenceAdmin(data.idToken);

    const { getAdminDb } = await import("./firebase-admin");
    const { FieldValue } = await import("firebase-admin/firestore");

    const db = getAdminDb();

    const evidenceRef = db
      .collection("project_evidence")
      .doc(data.evidenceId);

    const auditRef = db
      .collection("project_evidence_audit")
      .doc();

    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(evidenceRef);

      if (!snapshot.exists) {
        throw new Error("Evidence record not found.");
      }

      const current = snapshot.data()!;

      if (current.reviewStatus !== "pending") {
        throw new Error(
          "Only pending evidence can receive a moderation decision.",
        );
      }

      // Prevent reviewers from moderating their own submissions.
      if (current.submittedBy === reviewer.uid) {
        throw new Error(
          "You cannot moderate evidence you submitted.",
        );
      }

      if (current.verificationStatus === "verified") {
        throw new Error("Verified evidence cannot be moderated.");
      }

      const now = new Date();

      transaction.update(evidenceRef, {
        reviewStatus: data.decision,
        reviewedBy: reviewer.uid,
        reviewedAt: now,
        reviewReason: data.reason || null,
        updatedAt: now,
      });

      transaction.create(auditRef, {
        evidenceId: data.evidenceId,
        projectId: safeString(current.projectId),
        action: "moderation",
        previousReviewStatus: current.reviewStatus,
        newReviewStatus: data.decision,
        reviewerUid: reviewer.uid,
        reviewerRole: reviewer.role,
        reason: data.reason || null,
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    return {
      ok: true as const,
      message: "Evidence moderation decision recorded.",
    };
  });

// VERIFY EVIDENCE

export const verifyEvidence = createServerFn({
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
      !("evidenceId" in input) ||
      typeof input.evidenceId !== "string" ||
      !input.evidenceId.trim() ||
      input.evidenceId.length > 200 ||
      !("reason" in input) ||
      typeof input.reason !== "string" ||
      !input.reason.trim() ||
      input.reason.trim().length > 2000
    ) {
      throw new Error("Invalid evidence verification request.");
    }

    return {
      idToken: input.idToken,
      evidenceId: input.evidenceId.trim(),
      reason: input.reason.trim(),
    };
  })
  .handler(async ({ data }) => {
    const reviewer = await verifyEvidenceAdmin(data.idToken);

    if (reviewer.role === "evidence_moderator") {
      throw new Error(
        "Evidence moderators cannot verify evidence.",
      );
    }

    const { getAdminDb } = await import("./firebase-admin");
    const { FieldValue } = await import("firebase-admin/firestore");

    const db = getAdminDb();

    const evidenceRef = db
      .collection("project_evidence")
      .doc(data.evidenceId);

    const auditRef = db
      .collection("project_evidence_audit")
      .doc();

    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(evidenceRef);

      if (!snapshot.exists) {
        throw new Error("Evidence record not found.");
      }

      const current = snapshot.data()!;

      if (current.reviewStatus !== "accepted") {
        throw new Error(
          "Only accepted evidence can be verified.",
        );
      }

      if (current.verificationStatus === "verified") {
        throw new Error("Evidence is already verified.");
      }

      // Prevent submitters from verifying their own submissions.
      if (current.submittedBy === reviewer.uid) {
        throw new Error(
          "You cannot verify evidence you submitted.",
        );
      }

      const now = new Date();

      transaction.update(evidenceRef, {
        verificationStatus: "verified",
        verifiedBy: reviewer.uid,
        verifiedAt: now,
        verificationReason: data.reason,
        updatedAt: now,
      });

      transaction.create(auditRef, {
        evidenceId: data.evidenceId,
        projectId: safeString(current.projectId),
        action: "verification",
        previousVerificationStatus:
          current.verificationStatus,
        newVerificationStatus: "verified",
        reviewerUid: reviewer.uid,
        reviewerRole: reviewer.role,
        reason: data.reason,
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    return {
      ok: true as const,
      message: "Evidence successfully verified.",
    };
  });
