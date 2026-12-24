
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { verifyAdminIdentity } from "../lib/admin-auth.functions";

const ALLOWED_ROLES = [
  "super_admin",
  "admin",
  "professional_reviewer",
  "evidence_moderator",
] as const;

type AdminRole = (typeof ALLOWED_ROLES)[number];

function isAdminRole(value: unknown): value is AdminRole {
  return (
    typeof value === "string" &&
    ALLOWED_ROLES.includes(value as AdminRole)
  );
}

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      if (!user) {
        setRole(null);
        setEmail("");
        setLoading(false);
        await navigate({ to: "/admin/login", replace: true });
        return;
      }

      setLoading(true);
      setError("");

      let timeout: ReturnType<typeof setTimeout> | undefined;

      try {
        const idToken = await user.getIdToken(true);

        const result = await Promise.race([
          verifyAdminIdentity({ data: { idToken } }),
          new Promise<never>((_, reject) => {
            timeout = setTimeout(
              () => reject(new Error("ORACLE_ADMIN_VERIFICATION_TIMEOUT")),
              15000,
            );
          }),
        ]);

        if (!active) return;

        if (!result.ok) {
          throw new Error(result.code);
        }

        if (!isAdminRole(result.role)) {
          throw new Error("ORACLE_ROLE_UNAUTHORIZED");
        }

        setRole(result.role);
        setEmail(result.email ?? user.email ?? "");
      } catch (err) {
        console.error("Admin authorization failed:", err);

        try {
          await signOut(auth);
        } catch (signOutError) {
          console.error("Failed to clear unauthorized session:", signOutError);
        }

        if (active) {
          setRole(null);
          setEmail("");
          setError(
            "Administrator verification failed. Please sign in again.",
          );
        }
      } finally {
        if (timeout) clearTimeout(timeout);
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [navigate]);

  async function handleLogout() {
    try {
      await signOut(auth);
    } finally {
      await navigate({ to: "/admin/login", replace: true });
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080810] px-5">
        <p className="text-sm text-[#C7CBD6]">
          Verifying administrator access...
        </p>
      </main>
    );
  }

  if (error || !role) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080810] px-5">
        <div className="w-full max-w-md rounded-2xl border border-[#302044] bg-[#151522] p-7 text-center">
          <h1 className="text-xl font-bold text-white">
            Access verification failed
          </h1>
          <p
            role="alert"
            className="mt-3 text-sm text-[#C7CBD6]"
          >
            {error || "Your administrator access could not be verified."}
          </p>
          <button
            onClick={handleLogout}
            className="mt-6 w-full rounded-lg bg-[#8B2CFF] px-4 py-3 text-sm font-semibold text-white"
          >
            Return to sign in
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080810] text-white">
      <header className="border-b border-[#302044] bg-[#151522]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/oracle.webp"
              alt="ORACLE"
              className="h-10 w-10 object-contain"
            />
            <div>
              <h1 className="text-lg font-bold">ORACLE</h1>
              <p className="text-xs text-[#8E91A3]">Administration</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-[#302044] px-4 py-2 text-sm text-[#C7CBD6]"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10">
        <p className="text-sm text-[#B45CFF]">
          Secure administration
        </p>
        <h2 className="mt-2 text-3xl font-bold">Admin Dashboard</h2>

        <section className="mt-8 rounded-xl border border-[#302044] bg-[#151522] p-5">
          <p className="text-xs uppercase text-[#8E91A3]">
            Signed-in account
          </p>
          <p className="mt-2 font-medium">{email}</p>
          <p className="mt-2 text-sm capitalize text-[#B45CFF]">
            Role: {role.replaceAll("_", " ")}
          </p>
        </section>

        <h3 className="mb-4 mt-10 text-lg font-semibold">
          Administration modules
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Project Management", "Review project submissions and publication decisions."],
            ["Evidence Review", "Examine submitted evidence and assessments."],
            ["Reviewer Management", "Manage authorized reviewers and responsibilities."],
          ].map(([title, description]) => (
            <section
              key={title}
              className="rounded-xl border border-[#302044] bg-[#151522] p-5"
            >
              <h4 className="font-semibold">{title}</h4>
              <p className="mt-2 text-sm text-[#8E91A3]">
                {description}
              </p>
              <p className="mt-4 text-xs text-[#B45CFF]">
                Not connected yet
              </p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
