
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
