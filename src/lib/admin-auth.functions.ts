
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

const ALLOWED_DIAGNOSTICS = [
  "ORACLE_ADMIN_ENV_MISSING",
  "ORACLE_ADMIN_PROJECT_MISMATCH",
  "ORACLE_ADMIN_CLIENT_EMAIL_INVALID",
  "ORACLE_ADMIN_PRIVATE_KEY_FORMAT_INVALID",
  "ORACLE_ADMIN_PRIVATE_KEY_PARSE_FAILED",
  "ORACLE_ADMIN_APP_INIT_FAILED",
] as const;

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
      const message =
        error instanceof Error ? error.message : "";

      const code = ALLOWED_DIAGNOSTICS.includes(
        message as (typeof ALLOWED_DIAGNOSTICS)[number],
      )
        ? message
        : "ORACLE_ADMIN_APP_INIT_FAILED";

      console.error("ORACLE_ADMIN_INIT_DIAGNOSTIC:", code);

      return {
        ok: false as const,
        code,
      };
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

      return {
        ok: false as const,
        code: "ORACLE_TOKEN_VERIFICATION_ERROR",
      };
    }

    const role = decodedToken.oracleRole;

    if (!isAdminRole(role)) {
      return {
        ok: false as const,
        code: "ORACLE_ROLE_MISSING",
      };
    }

    const requiresAdminClaim =
      role === "super_admin" || role === "admin";

    if (decodedToken.admin !== requiresAdminClaim) {
      return {
        ok: false as const,
        code: "ORACLE_ADMIN_CLAIM_INVALID",
      };
    }

    return {
      ok: true as const,
      uid: decodedToken.uid,
      email: decodedToken.email ?? null,
      role,
    };
  });
