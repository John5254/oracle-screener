
import { getAdminAuth } from "./firebase-admin-auth";

export const ORACLE_ADMIN_ROLES = [
  "super_admin",
  "admin",
  "professional_reviewer",
  "evidence_moderator",
] as const;

export type OracleAdminRole =
  (typeof ORACLE_ADMIN_ROLES)[number];

export type AdminPermission =
  | "view_dashboard"
  | "review_projects"
  | "publish_projects"
  | "review_professional_assessments"
  | "moderate_evidence"
  | "manage_admins";

const ROLE_PERMISSIONS: Record<
  OracleAdminRole,
  readonly AdminPermission[]
> = {
  super_admin: [
    "view_dashboard",
    "review_projects",
    "publish_projects",
    "review_professional_assessments",
    "moderate_evidence",
    "manage_admins",
  ],

  admin: [
    "view_dashboard",
    "review_projects",
    "publish_projects",
    "review_professional_assessments",
    "moderate_evidence",
  ],

  professional_reviewer: [
    "view_dashboard",
    "review_professional_assessments",
  ],

  evidence_moderator: [
    "view_dashboard",
    "moderate_evidence",
  ],
};

function isOracleAdminRole(
  value: unknown,
): value is OracleAdminRole {
  return (
    typeof value === "string" &&
    ORACLE_ADMIN_ROLES.includes(value as OracleAdminRole)
  );
}

export async function authorizeOracleAdmin(
  idToken: string,
  permission: AdminPermission,
) {
  if (
    typeof idToken !== "string" ||
    idToken.length === 0 ||
    idToken.length > 10_000
  ) {
    throw new Error("Invalid authentication token.");
  }

  const decodedToken = await getAdminAuth().verifyIdToken(
    idToken,
    true,
  );

  const role = decodedToken.oracleRole;

  if (!isOracleAdminRole(role)) {
    throw new Error("Unauthorized ORACLE account.");
  }

  const requiresAdminClaim =
    role === "super_admin" || role === "admin";

  if (decodedToken.admin !== requiresAdminClaim) {
    throw new Error("Invalid ORACLE administrator claims.");
  }

  const permissions = ROLE_PERMISSIONS[role];

  if (!permissions.includes(permission)) {
    throw new Error("You do not have permission to perform this action.");
  }

  return {
    uid: decodedToken.uid,
    email: decodedToken.email ?? null,
    role,
  };
}
