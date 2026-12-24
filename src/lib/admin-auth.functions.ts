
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
      throw new Error("A valid Firebase ID token is required.");
    }

    return { idToken: data.idToken };
  })
  .handler(async ({ data }) => {
    const { getAdminAuth } = await import("./firebase-admin-auth");

    const decodedToken = await getAdminAuth().verifyIdToken(
      data.idToken,
      true,
    );

    const role = decodedToken.oracleRole;

    if (!isAdminRole(role)) {
      throw new Error("This account has no authorized ORACLE role.");
    }

    const requiresAdminClaim =
      role === "super_admin" || role === "admin";

    if (decodedToken.admin !== requiresAdminClaim) {
      throw new Error("Administrator claims are invalid.");
    }

    return {
      uid: decodedToken.uid,
      email: decodedToken.email ?? null,
      role,
    };
  });
