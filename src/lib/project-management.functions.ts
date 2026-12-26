
import { createServerFn } from "@tanstack/react-start";
import { Timestamp } from "firebase-admin/firestore";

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

function toIsoString(value: unknown): string | null {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "string") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }

  return null;
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === "string") {
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? 0 : time;
  }

  return 0;
}

function safeString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export const listProjectSubmissions = createServerFn({
  method: "POST",
})
  .validator((input: unknown) => {
    if (
      typeof input !== "object" ||
      input === null ||
      !("idToken" in input) ||
      typeof input.idToken !== "string" ||
      !input.idToken ||
      input.idToken.length > 10_000
    ) {
      throw new Error("Invalid authentication token.");
    }

    return { idToken: input.idToken };
  })
  .handler(async ({ data }) => {
    const { getAdminAuth } = await import("./firebase-admin-auth");

    const adminAuth = getAdminAuth();

    const decodedToken = await adminAuth.verifyIdToken(
      data.idToken,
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

    const { getAdminDb } = await import("./firebase-admin");

    const db = getAdminDb();

    // Fetch documents without ordering by a field that may be missing.
    const snapshot = await db
      .collection("project_submissions")
      .get();

    const allSubmissions = snapshot.docs.map((document) => {
      const item = document.data();

      const submittedAt = item.submittedAt ?? item.createdAt;

      return {
        submissionId: document.id,

        projectName: safeString(
          item.projectName ?? item.name,
        ),

        tokenName: safeString(
          item.tokenName ?? item.name,
        ),

        symbol: safeString(item.symbol),

        chain: safeString(
          item.chain ?? item.blockchain,
        ),

        contract: safeString(
          item.contract ?? item.contractAddress,
        ),

        website: safeString(item.website),
        telegram: safeString(item.telegram),
        x: safeString(item.x),
        email: safeString(item.email),
        description: safeString(item.description),

        status: safeString(item.status) || "under_review",

        createdAt: toIsoString(submittedAt),
        updatedAt: toIsoString(item.updatedAt),
        approvedAt: toIsoString(item.approvedAt),

        sortTime: toMillis(submittedAt),
      };
    });

    // Show the newest submissions first.
    allSubmissions.sort(
      (a, b) => b.sortTime - a.sortTime,
    );

    const submissions = allSubmissions
      .slice(0, 50)
      .map(({ sortTime, ...submission }) => submission);

    return {
      ok: true as const,
      submissions,
      total: allSubmissions.length,
    };
  });


export const getProjectSubmission = createServerFn({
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
      !("submissionId" in input) ||
      typeof input.submissionId !== "string" ||
      !input.submissionId.trim() ||
      input.submissionId.length > 200
    ) {
      throw new Error("Invalid request.");
    }

    return {
      idToken: input.idToken,
      submissionId: input.submissionId.trim(),
    };
  })
  .handler(async ({ data }) => {
    const { getAdminAuth } = await import("./firebase-admin-auth");

    const adminAuth = getAdminAuth();

    const decodedToken = await adminAuth.verifyIdToken(
      data.idToken,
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

    
    const { getAdminDb } = await import("./firebase-admin");

    const db = getAdminDb();

    const document = await db
      .collection("project_submissions")
      .doc(data.submissionId)
      .get();

    if (!document.exists) {
      throw new Error("Project submission not found.");
    }

    const item = document.data()!;

    const submittedAt = item.submittedAt ?? item.createdAt;

    return {
      ok: true as const,
      submission: {
        submissionId: document.id,
        projectName: safeString(
          item.projectName ?? item.name,
        ),
        tokenName: safeString(
          item.tokenName ?? item.name,
        ),
        symbol: safeString(item.symbol),
        chain: safeString(
          item.chain ?? item.blockchain,
        ),
        contract: safeString(
          item.contract ?? item.contractAddress,
        ),
        website: safeString(item.website),
        telegram: safeString(item.telegram),
        x: safeString(item.x),
        email: safeString(item.email),
        description: safeString(item.description),
        status: safeString(item.status) || "under_review",
        createdAt: toIsoString(submittedAt),
        updatedAt: toIsoString(item.updatedAt),
        approvedAt: toIsoString(item.approvedAt),
      },
    };
  });

