import { describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import {
  ADMIN_ROLES,
  APPROVED_SUPER_ADMIN_UID,
  AdminProvisioningError,
  ORACLE_PROJECT_ID,
  assertOracleScreenerProject,
  provisionAdminRole,
  validateProvisioningRequest,
  type AdminAuth,
} from "./admin-provisioning";

const repositoryRoot = process.cwd();
const ignoredDirectories = new Set([
  ".git",
  ".output",
  ".tanstack",
  ".wrangler",
  "coverage",
  "dist",
  "node_modules",
]);

function collectSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      return ignoredDirectories.has(entry.name) ? [] : collectSourceFiles(path);
    }
    return entry.isFile() && /\.(?:[cm]?[jt]sx?)$/.test(path) ? [path] : [];
  });
}

describe("administrator provisioning safeguards", () => {
  it.each(ADMIN_ROLES)("accepts the permitted role %s", (role) => {
    const uid = role === "super_admin" ? APPROVED_SUPER_ADMIN_UID : "existing-auth-user";

    expect(validateProvisioningRequest(uid, role)).toEqual({ uid, role });
  });

  it.each(["owner", "Admin", "superadmin", ""])("rejects the unapproved role %s", (role) => {
    expect(() => validateProvisioningRequest("existing-auth-user", role)).toThrow(
      AdminProvisioningError,
    );
  });

  it("restricts super_admin to the approved bootstrap UID", () => {
    expect(() => validateProvisioningRequest("another-user", "super_admin")).toThrow(
      /approved bootstrap UID/,
    );
  });

  it("rejects a project other than oracle-screener", () => {
    expect(() => assertOracleScreenerProject("another-project")).toThrow(/oracle-screener/);
  });

  it("preserves existing custom claims when assigning a role", async () => {
    const auth: AdminAuth = {
      getUser: vi.fn().mockResolvedValue({
        uid: "existing-auth-user",
        customClaims: { beta: true, role: "member" },
      }),
      setCustomUserClaims: vi.fn().mockResolvedValue(undefined),
    };

    await provisionAdminRole(
      auth,
      ORACLE_PROJECT_ID,
      "existing-auth-user",
      "professional_reviewer",
    );

    expect(auth.setCustomUserClaims).toHaveBeenCalledWith("existing-auth-user", {
      beta: true,
      role: "professional_reviewer",
    });
  });

  it("requires an existing Firebase Auth user before setting claims", async () => {
    const auth: AdminAuth = {
      getUser: vi.fn().mockRejectedValue(new Error("not found")),
      setCustomUserClaims: vi.fn().mockResolvedValue(undefined),
    };

    await expect(
      provisionAdminRole(auth, ORACLE_PROJECT_ID, "missing-user", "admin"),
    ).rejects.toThrow();
    expect(auth.setCustomUserClaims).not.toHaveBeenCalled();
  });

  it("keeps Firebase Admin SDK imports limited to the CLI script", () => {
    const sdkImport =
      /(?:from\s*|import\s*(?:\(\s*)?|require\s*\()\s*["']firebase-admin(?:\/[^"']*)?["']/;
    const imports = collectSourceFiles(repositoryRoot)
      .filter((path) => !/\.test\.[cm]?[jt]sx?$/.test(path))
      .filter((path) => sdkImport.test(readFileSync(path, "utf8")))
      .map((path) => relative(repositoryRoot, path).split(sep).join("/"))
      .sort();

    expect(imports).toEqual(["scripts/set-admin-claim.ts"]);
  });

  it("reads credentials only from the dedicated environment variable", () => {
    const script = readFileSync(join(repositoryRoot, "scripts", "set-admin-claim.ts"), "utf8");

    expect(script).toContain('process.env["FIREBASE_SERVICE_ACCOUNT_JSON"]');
    expect(script).not.toMatch(/process\.env\["VITE_/);
    expect(script).not.toMatch(/\breadFile(?:Sync)?\s*\(/);
    expect(script).not.toMatch(/console\.(?:log|error)\(\s*error\s*\)/);
  });
});
