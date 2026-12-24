
import { createPrivateKey } from "node:crypto";
import {
  cert,
  getApps,
  initializeApp,
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

function getErrorDetails(error: unknown) {
  const item = error as {
    name?: unknown;
    code?: unknown;
  };

  const name =
    typeof item?.name === "string"
      ? item.name.replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 60)
      : "UnknownError";

  const code =
    typeof item?.code === "string"
      ? item.code.replace(/[^a-zA-Z0-9_./-]/g, "").slice(0, 80)
      : "NO_ERROR_CODE";

  return { name, code };
}

function getAdminApp() {
  const projectId =
    process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();

  const clientEmail =
    process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();

  const rawPrivateKey =
    process.env.FIREBASE_ADMIN_PRIVATE_KEY;

  if (!projectId || !clientEmail || !rawPrivateKey) {
    throw new Error("ORACLE_ADMIN_ENV_MISSING");
  }

  if (projectId !== "oracle-screener") {
    throw new Error("ORACLE_ADMIN_PROJECT_MISMATCH");
  }

  if (!clientEmail.endsWith(".iam.gserviceaccount.com")) {
    throw new Error("ORACLE_ADMIN_CLIENT_EMAIL_INVALID");
  }

  const privateKey = rawPrivateKey
    .replace(/\\n/g, "\n")
    .trim();

  if (
    !privateKey.startsWith("-----BEGIN PRIVATE KEY-----") ||
    !privateKey.endsWith("-----END PRIVATE KEY-----")
  ) {
    throw new Error("ORACLE_ADMIN_PRIVATE_KEY_FORMAT_INVALID");
  }

  try {
    createPrivateKey({
      key: privateKey,
      format: "pem",
    });
  } catch {
    throw new Error("ORACLE_ADMIN_PRIVATE_KEY_PARSE_FAILED");
  }

  const existingApp = getApps().find(
    (app) => app.name === "oracle-screener-admin",
  );

  if (existingApp) {
    return existingApp;
  }

  try {
    // Both credential creation and app initialization
    // are now covered by the diagnostic handler.
    const credential = cert({
      projectId,
      clientEmail,
      privateKey,
    });

    return initializeApp(
      {
        credential,
        projectId,
      },
      "oracle-screener-admin",
    );
  } catch (error) {
    const details = getErrorDetails(error);

    console.error(
      "ORACLE_ADMIN_APP_INIT_FAILED:",
      details,
    );

    throw new Error(
      `ORACLE_ADMIN_APP_INIT_FAILED:${details.name}:${details.code}`,
    );
  }
}

export function getAdminAuth() {
  try {
    return getAuth(getAdminApp());
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith("ORACLE_ADMIN_")
    ) {
      throw error;
    }

    const details = getErrorDetails(error);

    console.error(
      "ORACLE_ADMIN_AUTH_INIT_FAILED:",
      details,
    );

    throw new Error(
      `ORACLE_ADMIN_AUTH_INIT_FAILED:${details.name}:${details.code}`,
    );
  }
}
