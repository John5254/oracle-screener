
export const ORACLE_PROJECT_ID = "oracle-screener";
export const APPROVED_SUPER_ADMIN_UID = "HdZrmjUY8If9VyM8QBU7kYeSNjx1";

export const ADMIN_ROLES = [
  "super_admin",
  "admin",
  "professional_reviewer",
  "evidence_moderator",
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export class AdminProvisioningError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminProvisioningError";
  }
}

export interface AdminAuth {
  getUser(uid: string): Promise<{
    uid: string;
    customClaims?: Record<string, unknown>;
  }>;

  setCustomUserClaims(
    uid: string,
    customClaims: Record<string, unknown>,
  ): Promise<void>;
}

function isAdminRole(role: string): role is AdminRole {
  return ADMIN_ROLES.some((allowedRole) => allowedRole === role);
}

export function isPrivilegedAdminRole(
  role: AdminRole,
): boolean {
  return role === "super_admin" || role === "admin";
}

export function assertOracleScreenerProject(
  projectId: unknown,
): asserts projectId is typeof ORACLE_PROJECT_ID {
  if (projectId !== ORACLE_PROJECT_ID) {
    throw new AdminProvisioningError(
      "Firebase credentials must target the oracle-screener project.",
    );
  }
}

export function validateProvisioningRequest(
  uid: unknown,
  role: unknown,
): { uid: string; role: AdminRole } {
  if (
    typeof uid !== "string" ||
    uid.length === 0 ||
    uid.trim() !== uid
  ) {
    throw new AdminProvisioningError(
      "A valid Firebase Auth UID is required.",
    );
  }

  if (typeof role !== "string" || !isAdminRole(role)) {
    throw new AdminProvisioningError(
      "The requested administrator role is not permitted.",
    );
  }

  if (
    role === "super_admin" &&
    uid !== APPROVED_SUPER_ADMIN_UID
  ) {
    throw new AdminProvisioningError(
      "super_admin is restricted to the approved bootstrap UID.",
    );
  }

  return { uid, role };
}

export async function provisionAdminRole(
  auth: AdminAuth,
  projectId: unknown,
  uid: unknown,
  role: unknown,
): Promise<void> {
  assertOracleScreenerProject(projectId);

  const request = validateProvisioningRequest(uid, role);
  const user = await auth.getUser(request.uid);

  const {
    role: _legacyRole,
    admin: _previousAdmin,
    oracleRole: _previousOracleRole,
    ...existingClaims
  } = user.customClaims ?? {};

  await auth.setCustomUserClaims(user.uid, {
    ...existingClaims,
    admin: isPrivilegedAdminRole(request.role),
    oracleRole: request.role,
  });
}
