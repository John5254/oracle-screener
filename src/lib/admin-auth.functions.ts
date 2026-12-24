
import { createServerFn } from "@tanstack/react-start";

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

export const verifyAdminIdentity = createServerFn({
  method: "POST",
})
  .validator((data: unknown) => {
    if (
      typeof data !== "object" ||
      data === null ||
      !("idToken" in data) ||
      typeof data.idToken !== "string" ||
      data.idToken.length === 0 ||
      data.idToken.length > 10_000
    ) {
      throw new Error("Invalid authentication token.");
    }

    return { idToken: data.idToken };
  })
  .handler(async ({ data }) => {
    let adminAuth;

    try {
      const adminModule = await import("./firebase-admin-auth");
      adminAuth = adminModule.getAdminAuth();
    } catch (error) {
      const code =
        error instanceof Error ? error.message : "UNKNOWN";

      console.error("ORACLE_ADMIN_INIT_DIAGNOSTIC:", code);

      throw new Error(code);
    }

    let decodedToken;

    try {
      decodedToken = await adminAuth.verifyIdToken(
        data.idToken,
        true,
      );
    } catch (error) {
      console.error(
        "ORACLE_TOKEN_VERIFICATION_FAILED:",
        error instanceof Error ? error.message : "UNKNOWN",
      );

      throw new Error("ORACLE_TOKEN_VERIFICATION_ERROR");
    }

    const role = decodedToken.oracleRole;

    if (!isAdminRole(role)) {
      throw new Error("ORACLE_ROLE_MISSING");
    }

    const requiresAdminClaim =
      role === "super_admin" || role === "admin";

    if (decodedToken.admin !== requiresAdminClaim) {
      throw new Error("ORACLE_ADMIN_CLAIM_INVALID");
    }

    return {
      uid: decodedToken.uid,
      email: decodedToken.email ?? null,
      role,
    };
  });
