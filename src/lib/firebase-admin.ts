
import { getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import {
  getAdminAuth as getValidatedAdminAuth,
} from "./firebase-admin-auth";

/**
 * Server-only Firebase Admin access.
 * Reuses the validated Admin SDK initialization.
 * Never import this module into browser-facing code.
 */

function getAdminApp() {
  // Initialize and validate the shared Firebase Admin app.
  getValidatedAdminAuth();

  const app = getApps().find(
    (item) => item.name === "oracle-screener-admin",
  );

  if (!app) {
    throw new Error("ORACLE_ADMIN_APP_NOT_INITIALIZED");
  }

  return app;
}

export function getAdminDb() {
  return getFirestore(getAdminApp());
}

export function getAdminAuth() {
  return getValidatedAdminAuth();
}
