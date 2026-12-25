
import { createServerFn } from "@tanstack/react-start";
import { getAdminAuth } from "./firebase-admin-auth";

const PROJECT_ID = "oracle-screener";
const SUPER_ADMIN_UID = "HdZrmjUY8If9VyM8QBU7kYeSNjx1";

function validateInput(value: unknown) {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid request.");
  }

  return value as Record<string, unknown>;
}

async function requireSuperAdmin(idToken: unknown) {
  if (
    typeof idToken !== "string" ||
    !idToken ||
    idToken.length > 10_000
  ) {
    throw new Error("Authentication required.");
  }

  const auth = getAdminAuth();
  const decoded = await auth.verifyIdToken(idToken, true);

  if (
    decoded.uid !== SUPER_ADMIN_UID ||
    decoded.oracleRole !== "super_admin" ||
    decoded.admin !== true
  ) {
    throw new Error("Super Admin access required.");
  }

  return auth;
}

export const listAdministrators = createServerFn({
  method: "POST",
})
  .validator((value: unknown) => {
    const data = validateInput(value);

    return { idToken: data.idToken };
  })
  .handler(async ({ data }) => {
    const auth = await requireSuperAdmin(data.idToken);

    const administrators = [];
    let pageToken: string | undefined;

    do {
      const result = await auth.listUsers(1000, pageToken);

      for (const user of result.users) {
        const role = user.customClaims?.oracleRole;

        if (
          role === "super_admin" ||
          role === "admin" ||
          role === "professional_reviewer" ||
          role === "evidence_moderator"
        ) {
          administrators.push({
            uid: user.uid,
            email: user.email ?? null,
            role,
            disabled: user.disabled,
            createdAt: user.metadata.creationTime,
            lastSignInAt: user.metadata.lastSignInTime ?? null,
          });
        }
      }

      pageToken = result.pageToken;
    } while (pageToken);

    return {
      ok: true as const,
      administrators,
    };
  });

export const createAdministrator = createServerFn({
  method: "POST",
})
  .validator((value: unknown) => {
    const data = validateInput(value);

    if (
      typeof data.email !== "string" ||
      data.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
    ) {
      throw new Error("A valid email address is required.");
    }

    return {
      idToken: data.idToken,
      email: data.email.trim().toLowerCase(),
    };
  })
  .handler(async ({ data }) => {
    const auth = await requireSuperAdmin(data.idToken);

    let user;

    try {
      user = await auth.getUserByEmail(data.email);
    } catch (error) {
      const code = (error as { code?: string })?.code;

      if (code !== "auth/user-not-found") {
        throw new Error("Unable to look up this account.");
      }

      user = await auth.createUser({
        email: data.email,
        emailVerified: false,
        disabled: false,
      });
    }

    if (user.uid === SUPER_ADMIN_UID) {
      throw new Error("The Super Admin account cannot be reassigned.");
    }

    const existingRole = user.customClaims?.oracleRole;

    if (existingRole === "super_admin") {
      throw new Error("A Super Admin account cannot be reassigned.");
    }

    const {
      role: _legacyRole,
      admin: _previousAdmin,
      oracleRole: _previousOracleRole,
      ...existingClaims
    } = user.customClaims ?? {};

    await auth.setCustomUserClaims(user.uid, {
      ...existingClaims,
      admin: true,
      oracleRole: "admin",
    });

    const resetLink = await auth.generatePasswordResetLink(
      data.email,
    );

    return {
      ok: true as const,
      uid: user.uid,
      email: data.email,
      role: "admin" as const,
      resetLink,
      message:
        "Administrator access assigned. Share the password-reset link securely with the administrator.",
    };
  });

export const revokeAdministrator = createServerFn({
  method: "POST",
})
  .validator((value: unknown) => {
    const data = validateInput(value);

    if (
      typeof data.uid !== "string" ||
      !data.uid.trim() ||
      data.uid.length > 128
    ) {
      throw new Error("A valid administrator UID is required.");
    }

    return {
      idToken: data.idToken,
      uid: data.uid,
    };
  })
  .handler(async ({ data }) => {
    const auth = await requireSuperAdmin(data.idToken);

    if (data.uid === SUPER_ADMIN_UID) {
      throw new Error("The Super Admin account cannot be revoked.");
    }

    const user = await auth.getUser(data.uid);
    const role = user.customClaims?.oracleRole;

    if (role === "super_admin") {
      throw new Error("A Super Admin account cannot be revoked.");
    }

    const {
      role: _legacyRole,
      admin: _previousAdmin,
      oracleRole: _previousOracleRole,
      ...existingClaims
    } = user.customClaims ?? {};

    await auth.setCustomUserClaims(user.uid, existingClaims);
    await auth.revokeRefreshTokens(user.uid);

    return {
      ok: true as const,
      uid: user.uid,
      message: "Administrator access revoked.",
    };
  });
  
