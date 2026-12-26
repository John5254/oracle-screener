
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

  return null;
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

    const snapshot = await db
      .collection("project_submissions")
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();

    const submissions = snapshot.docs.map((document) => {
      const item = document.data();

      return {
        submissionId: document.id,
        projectName: safeString(item.projectName),
        tokenName: safeString(item.tokenName),
        symbol: safeString(item.symbol),
        chain: safeString(item.chain),
        contract: safeString(item.contract),
        website: safeString(item.website),
        telegram: safeString(item.telegram),
        x: safeString(item.x),
        email: safeString(item.email),
        description: safeString(item.description),
        status: safeString(item.status) || "under_review",
        createdAt: toIsoString(item.createdAt),
        updatedAt: toIsoString(item.updatedAt),
        approvedAt: toIsoString(item.approvedAt),
      };
    });

    return {
      ok: true as const,
      submissions,
      total: submissions.length,
    };
  });
