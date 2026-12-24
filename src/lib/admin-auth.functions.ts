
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
      console.error("ORACLE Firebase Admin initialization failed:", error);
      throw new Error("ORACLE_SERVER_CONFIG_ERROR");
    }

    let decodedToken;

    try {
      decodedToken = await adminAuth.verifyIdToken(data.idToken, true);
    } catch (error) {
      console.error("ORACLE Firebase token verification failed:", error);
      throw new Error("ORACLE_TOKEN_VERIFICATION_ERROR");
    }

    const role = decodedToken.oracleRole;

    if (!isAdminRole(role)) {
      console.error("ORACLE authorization rejected: missing or invalid oracleRole claim.");
      throw new Error("ORACLE_ROLE_MISSING");
    }

    const requiresAdminClaim =
      role === "super_admin" || role === "admin";

    if (decodedToken.admin !== requiresAdminClaim) {
      console.error("ORACLE authorization rejected: inconsistent admin claim.");
      throw new Error("ORACLE_ADMIN_CLAIM_INVALID");
    }

    return {
      uid: decodedToken.uid,
      email: decodedToken.email ?? null,
      role,
    };
  });
