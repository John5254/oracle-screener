import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cert, initializeApp } from "firebase-admin/app";
import type { ServiceAccount } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import {
  AdminProvisioningError,
  ORACLE_PROJECT_ID,
  assertOracleScreenerProject,
  provisionAdminRole,
} from "../src/lib/admin-provisioning";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readServiceAccount(): ServiceAccount & {
  projectId: typeof ORACLE_PROJECT_ID;
} {
  const raw = process.env["FIREBASE_SERVICE_ACCOUNT_JSON"];

  if (!raw) {
    throw new AdminProvisioningError("FIREBASE_SERVICE_ACCOUNT_JSON must be securely provided.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AdminProvisioningError("FIREBASE_SERVICE_ACCOUNT_JSON must contain valid JSON.");
  }

  if (!isRecord(parsed)) {
    throw new AdminProvisioningError("FIREBASE_SERVICE_ACCOUNT_JSON has an invalid format.");
  }

  const projectId = parsed["project_id"];
  assertOracleScreenerProject(projectId);

  const clientEmail = parsed["client_email"];
  const privateKey = parsed["private_key"];
  if (typeof clientEmail !== "string" || typeof privateKey !== "string") {
    throw new AdminProvisioningError(
      "FIREBASE_SERVICE_ACCOUNT_JSON is missing required credential fields.",
    );
  }

  return {
    projectId,
    clientEmail,
    privateKey,
  };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length !== 2) {
    throw new AdminProvisioningError("Usage: npm run set:admin -- <firebase-auth-uid> <role>");
  }

  const uid = args[0] ?? "";
  const role = args[1] ?? "";
  const serviceAccount = readServiceAccount();
  const app = initializeApp({
    credential: cert(serviceAccount),
    projectId: ORACLE_PROJECT_ID,
  });

  await provisionAdminRole(getAuth(app), serviceAccount.projectId, uid, role);

  console.info(`Assigned ${role} to Firebase Auth UID ${uid} in ${ORACLE_PROJECT_ID}.`);
}

function isDirectInvocation(): boolean {
  const entryPoint = process.argv[1];
  return typeof entryPoint === "string" && resolve(entryPoint) === fileURLToPath(import.meta.url);
}

if (isDirectInvocation()) {
  void main().catch((error: unknown) => {
    if (error instanceof AdminProvisioningError) {
      console.error(error.message);
    } else {
      console.error("Administrator provisioning failed. Sensitive details were omitted.");
    }
    process.exitCode = 1;
  });
}
