
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { verifyAdminIdentity } from "../lib/admin-auth.functions";
import { listProjectSubmissions } from "../lib/project-management.functions";
import {
  listAdministrators,
  createAdministrator,
  revokeAdministrator,
} from "../lib/admin-management.functions";

const ALLOWED_ROLES = [
  "super_admin",
  "admin",
  "professional_reviewer",
  "evidence_moderator",
] as const;

type AdminRole = (typeof ALLOWED_ROLES)[number];

type Administrator = {
  uid: string;
  email: string | null;
  role: string;
  disabled: boolean;
  createdAt: string;
  lastSignInAt: string | null;
};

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

  const [administrators, setAdministrators] = useState<Administrator[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminSuccess, setAdminSuccess] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [resetLink, setResetLink] = useState("");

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

  async function loadAdministrators() {
    const user = auth.currentUser;

    if (!user || role !== "super_admin") return;

    setAdminLoading(true);
    setAdminError("");

    try {
      const idToken = await user.getIdToken();

      const result = await listAdministrators({
        data: { idToken },
      });

      if (result.ok) {
        setAdministrators(result.administrators);
      }
    } catch (err) {
      console.error("Administrator listing failed:", err);
      setAdminError("Unable to load administrators. Please try again.");
    } finally {
      setAdminLoading(false);
    }
  }

  useEffect(() => {
    if (role === "super_admin") {
      void loadAdministrators();
    }
  }, [role]);

  async function handleCreateAdministrator(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const user = auth.currentUser;

    if (!user || role !== "super_admin") return;

    setSaving(true);
    setAdminError("");
    setAdminSuccess("");
    setResetLink("");

    try {
      const idToken = await user.getIdToken();

      const result = await createAdministrator({
        data: {
          idToken,
          email: newEmail,
        },
      });

      if (result.ok) {
        setAdminSuccess(
          `Administrator access assigned to ${result.email}.`,
        );
        setResetLink(result.resetLink);
        setNewEmail("");
        await loadAdministrators();
      }
    } catch (err) {
      console.error("Administrator creation failed:", err);
      setAdminError(
        err instanceof Error
          ? err.message
          : "Unable to create administrator.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleRevoke(uid: string, adminEmail: string | null) {
    const user = auth.currentUser;

    if (!user || role !== "super_admin") return;

    const confirmed = window.confirm(
      `Revoke administrator access for ${adminEmail ?? uid}?`,
    );

    if (!confirmed) return;

    setSaving(true);
    setAdminError("");
    setAdminSuccess("");

    try {
      const idToken = await user.getIdToken();

      const result = await revokeAdministrator({
        data: { idToken, uid },
      });

      if (result.ok) {
        setAdminSuccess("Administrator access has been revoked.");
        await loadAdministrators();
      }
    } catch (err) {
      console.error("Administrator revocation failed:", err);
      setAdminError(
        err instanceof Error
          ? err.message
          : "Unable to revoke administrator access.",
      );
    } finally {
      setSaving(false);
    }
  }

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
          <p role="alert" className="mt-3 text-sm text-[#C7CBD6]">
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
        <p className="text-sm text-[#B45CFF]">Secure administration</p>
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

        {role === "super_admin" && (
          <section className="mt-10 rounded-xl border border-[#302044] bg-[#151522] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-[#B45CFF]">
                  Super Admin only
                </p>
                <h3 className="mt-1 text-xl font-bold">
                  Administrator Management
                </h3>
                <p className="mt-2 text-sm text-[#8E91A3]">
                  Manage who has administrator access to ORACLE.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void loadAdministrators()}
                disabled={adminLoading}
                className="rounded-lg border border-[#302044] px-4 py-2 text-sm text-[#C7CBD6] disabled:opacity-50"
              >
                {adminLoading ? "Refreshing..." : "Refresh list"}
              </button>
            </div>

            <form
              onSubmit={handleCreateAdministrator}
              className="mt-7 rounded-lg border border-[#302044] p-4"
            >
              <h4 className="font-semibold">Add administrator</h4>
              <p className="mt-1 text-sm text-[#8E91A3]">
                Enter the email address of the person you want to authorize.
              </p>

              <label
                htmlFor="new-admin-email"
                className="mt-5 block text-sm text-[#C7CBD6]"
              >
                Administrator email
              </label>

              <input
                id="new-admin-email"
                type="email"
                required
                maxLength={254}
                value={newEmail}
                onChange={(event) => setNewEmail(event.target.value)}
                placeholder="admin@example.com"
                className="mt-2 w-full rounded-lg border border-[#302044] bg-[#080810] px-4 py-3 text-sm text-white outline-none focus:border-[#8B2CFF]"
              />

              <button
                type="submit"
                disabled={saving || !newEmail.trim()}
                className="mt-4 rounded-lg bg-[#8B2CFF] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Processing..." : "Add administrator"}
              </button>
            </form>

            {adminError && (
              <p role="alert" className="mt-4 text-sm text-[#EA3943]">
                {adminError}
              </p>
            )}

            {adminSuccess && (
              <p role="status" className="mt-4 text-sm text-[#16C784]">
                {adminSuccess}
              </p>
            )}

            {resetLink && (
              <div className="mt-4 rounded-lg border border-[#302044] p-4">
                <p className="text-sm font-semibold">
                  Password-reset link generated
                </p>
                <p className="mt-2 break-all text-xs text-[#C7CBD6]">
                  {resetLink}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(resetLink);
                  }}
                  className="mt-3 rounded-lg border border-[#302044] px-4 py-2 text-sm"
                >
                  Copy reset link
                </button>
                <p className="mt-2 text-xs text-[#8E91A3]">
                  Share this link privately with the administrator.
                  Do not post it publicly.
                </p>
              </div>
            )}

            <div className="mt-8">
              <h4 className="font-semibold">Current administrators</h4>

              {adminLoading ? (
                <p className="mt-4 text-sm text-[#8E91A3]">
                  Loading administrators...
                </p>
              ) : administrators.length === 0 ? (
                <p className="mt-4 text-sm text-[#8E91A3]">
                  No administrator accounts found.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {administrators.map((admin) => (
                    <div
                      key={admin.uid}
                      className="flex flex-col justify-between gap-4 rounded-lg border border-[#302044] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="break-all font-medium">
                          {admin.email ?? "No email"}
                        </p>
                        <p className="mt-1 text-xs capitalize text-[#B45CFF]">
                          {admin.role.replaceAll("_", " ")}
                        </p>
                        <p className="mt-1 text-xs text-[#8E91A3]">
                          {admin.disabled ? "Account disabled" : "Account active"}
                        </p>
                      </div>

                      {admin.uid !==
                        "HdZrmjUY8If9VyM8QBU7kYeSNjx1" && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            void handleRevoke(admin.uid, admin.email)
                          }
                          className="rounded-lg border border-[#EA3943]/50 px-4 py-2 text-sm text-[#EA3943] disabled:opacity-50"
                        >
                          Revoke access
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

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
