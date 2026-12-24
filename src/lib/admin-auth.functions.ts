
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

function safeErrorDetails(error: unknown) {
  if (!(error instanceof Error)) {
    return {
      name: "UnknownError",
      code: "NO_ERROR_CODE",
      message: "Non-Error exception",
    };
  }

  const item = error as Error & { code?: unknown };

  return {
    name: error.name
      .replace(/[^a-zA-Z0-9_.-]/g, "")
      .slice(0, 60),

    code:
      typeof item.code === "string"
        ? item.code
            .replace(/[^a-zA-Z0-9_./-]/g, "")
            .slice(0, 80)
        : "NO_ERROR_CODE",

    message: error.message
      .replace(
        /-----BEGIN PRIVATE KEY-----[\s\S]*?-----END PRIVATE KEY-----/g,
        "[REDACTED]",
      )
      .replace(/[\r\n]+/g, " ")
      .slice(0, 180),
  };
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
      !data.idToken ||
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
      const details = safeErrorDetails(error);

      console.error("ORACLE_ADMIN_INIT_FAILURE:", details);

      return {
        ok: false as const,
        code: "ORACLE_ADMIN_INIT_UNKNOWN",
        details,
      };
    }

    let decodedToken;

    try {
      decodedToken = await adminAuth.verifyIdToken(
        data.idToken,
        true,
      );
    } catch (error) {
      const details = safeErrorDetails(error);

      console.error(
        "ORACLE_TOKEN_VERIFICATION_FAILED:",
        details,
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

    if (
      (requiresAdminClaim && decodedToken.admin !== true) ||
      (!requiresAdminClaim && decodedToken.admin === true)
    ) {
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
