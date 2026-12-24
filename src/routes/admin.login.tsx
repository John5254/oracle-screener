
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { verifyAdminIdentity } from "../lib/admin-auth.functions";

const ALLOWED_ROLES = [
  "super_admin",
  "admin",
  "professional_reviewer",
  "evidence_moderator",
] as const;

const SERVER_ERROR_MESSAGES: Record<string, string> = {
  ORACLE_ADMIN_ENV_MISSING:
    "One or more Firebase Admin environment variables are missing.",
  ORACLE_ADMIN_PROJECT_MISMATCH:
    "The Firebase Admin project ID does not match oracle-screener.",
  ORACLE_ADMIN_CLIENT_EMAIL_INVALID:
    "The Firebase Admin service account email is invalid.",
  ORACLE_ADMIN_PRIVATE_KEY_FORMAT_INVALID:
    "The Firebase Admin private key format is invalid.",
  ORACLE_ADMIN_PRIVATE_KEY_PARSE_FAILED:
    "Firebase Admin cannot parse the private key.",
  ORACLE_ADMIN_APP_INIT_FAILED:
    "Firebase Admin app initialization failed.",
  ORACLE_ADMIN_AUTH_INIT_FAILED:
    "Firebase Admin authentication initialization failed.",
  ORACLE_ADMIN_INIT_UNKNOWN:
    "Firebase Admin initialization failed.",
  ORACLE_TOKEN_VERIFICATION_ERROR:
    "Firebase could not verify your account token.",
  ORACLE_ROLE_MISSING:
    "Your account does not have a valid ORACLE administrator role.",
  ORACLE_ADMIN_CLAIM_INVALID:
    "Your ORACLE role and administrator claims do not match.",
};

export const Route = createFileRoute("/admin/login")({
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    let stage: "firebase_login" | "admin_verification" =
      "firebase_login";

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );

      stage = "admin_verification";

      const idToken = await credential.user.getIdToken(true);

      const result = await verifyAdminIdentity({
        data: { idToken },
      });

      if (!result.ok) {
        const details = "details" in result ? result.details : undefined;

        const diagnosticText = details
          ? `${result.code} | ${details.name} | ${details.code} | ${details.message}`
          : result.code;

        throw new Error(diagnosticText);
      }

      if (
        !ALLOWED_ROLES.includes(
          result.role as (typeof ALLOWED_ROLES)[number],
        )
      ) {
        throw new Error("Unauthorized ORACLE account.");
      }

      await navigate({ to: "/admin" });
    } catch (err) {
      const serverError =
        err instanceof Error ? err.message : String(err);

      console.error("ORACLE admin login failure:", {
        stage,
        message: serverError,
      });

      setPassword("");

      if (stage === "firebase_login") {
        const code =
          typeof err === "object" &&
          err !== null &&
          "code" in err
            ? String(err.code)
            : "";

        if (
          code === "auth/invalid-credential" ||
          code === "auth/wrong-password" ||
          code === "auth/user-not-found"
        ) {
          setError("Firebase rejected the email or password.");
        } else if (code === "auth/too-many-requests") {
          setError("Too many sign-in attempts. Please wait.");
        } else if (code === "auth/network-request-failed") {
          setError("Network error. Check your internet connection.");
        } else if (code === "auth/operation-not-allowed") {
          setError("Email and password sign-in is not enabled.");
        } else {
          setError("Firebase sign-in failed. Check your credentials.");
        }
      } else {
        try {
          await signOut(auth);
        } catch (signOutError) {
          console.error("Failed to clear unauthorized session:", signOutError);
        }

        const diagnosticCode = serverError.split(/[ |:]/)[0];

        const friendlyMessage =
          SERVER_ERROR_MESSAGES[diagnosticCode] ??
          "ORACLE administrator verification failed.";

        setError(`${friendlyMessage} Diagnostic: ${serverError}`);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080810] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <img
            src="/oracle.webp"
            alt="ORACLE SCREENER"
            className="mx-auto mb-5 h-16 w-16 object-contain"
          />

          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#B45CFF]">
            ORACLE SCREENER
          </p>

          <h1 className="mt-3 text-2xl font-bold text-white">
            Administrator Access
          </h1>

          <p className="mt-2 text-sm text-[#C7CBD6]">
            Secure access for authorized ORACLE personnel.
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="space-y-5 rounded-2xl border border-[#302044] bg-[#151522] p-6 shadow-2xl sm:p-8"
        >
          <div>
            <label htmlFor="admin-email" className="mb-2 block text-sm font-medium text-white">
              Email address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your administrator email"
              className="w-full rounded-lg border border-[#302044] bg-[#080810] px-4 py-3 text-sm text-white outline-none focus:border-[#8B2CFF]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-2 block text-sm font-medium text-white">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-[#302044] bg-[#080810] px-4 py-3 text-sm text-white outline-none focus:border-[#8B2CFF]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="break-words rounded-lg border border-[#EA3943]/30 bg-[#EA3943]/10 p-3 text-sm text-[#EA3943]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#8B2CFF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#B45CFF] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Verifying access..." : "Sign in securely"}
          </button>

          <p className="text-center text-xs text-[#8E91A3]">
            Restricted access. Authorized accounts only.
          </p>
        </form>

        <p className="mt-6 text-center text-xs text-[#77798A]">
          ORACLE SCREENER · Independent Project Intelligence
        </p>
      </div>
    </main>
  );
}
