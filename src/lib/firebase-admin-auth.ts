
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

/**
 * Server-only Firebase Admin initialization.
 * Never exposes private credentials.
 */

function getAdminApp() {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
  const rawPrivateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;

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

  const existingApp = getApps().find(
    (app) => app.name === "oracle-screener-admin",
  );

  if (existingApp) {
    return existingApp;
  }

  try {
    return initializeApp(
      {
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
        projectId,
      },
      "oracle-screener-admin",
    );
  } catch {
    throw new Error("ORACLE_ADMIN_INITIALIZATION_FAILED");
  }
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}
