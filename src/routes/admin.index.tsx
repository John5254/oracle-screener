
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

type ProjectSubmission = {
  submissionId: string;
  projectName: string;
  tokenName: string;
  symbol: string;
  chain: string;
  contract: string;
  website: string;
  telegram: string;
  x: string;
  email: string;
  description: string;
  status: string;
  createdAt: string | null;
  updatedAt: string | null;
  approvedAt: string | null;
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

  const [projects, setProjects] = useState<ProjectSubmission[]>([]);
  const [projectLoading, setProjectLoading] = useState(false);
  const [projectError, setProjectError] = useState("");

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

  async function loadProjectSubmissions() {
    const user = auth.currentUser;

    if (!user || !role) return;

    setProjectLoading(true);
    setProjectError("");

    try {
      const idToken = await user.getIdToken();

      const result = await listProjectSubmissions({
        data: { idToken },
      });

      if (result.ok) {
        setProjects(result.submissions);
      }
    } catch (err) {
      console.error("Project submissions loading failed:", err);
      setProjectError(
        "Unable to load project submissions. Please try again.",
      );
    } finally {
      setProjectLoading(false);
    }
  }

  useEffect(() => {
    if (role === "super_admin") {
      void loadAdministrators();
    }
  }, [role]);

  useEffect(() => {
    if (role) {
      void loadProjectSubmissions();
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
    <main className="min-h-screen bg-[#080810] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col justify-between gap-4 border-b border-[#302044] pb-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              ORACLE SCREENER
            </h1>
            <p className="mt-1 text-sm text-[#C7CBD6]">
              Administration dashboard
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-sm text-[#C7CBD6]">
              <p>{user?.email}</p>
              <p className="capitalize text-[#B45CFF]">
                {role.replaceAll("_", " ")}
              </p>
            </div>

            <Button
              variant="outline"
              onClick={handleLogout}
              className="border-[#302044] text-white hover:bg-[#151522]"
            >
              Sign out
            </Button>
          </div>
        </header>

        <section>
          <h2 className="text-xl font-semibold">Dashboard overview</h2>
          <p className="mt-1 text-sm text-[#C7CBD6]">
            Manage project submissions and ORACLE review operations.
          </p>
        </section>

        {role === "super_admin" && (
          <section className="space-y-5 rounded-xl border border-[#302044] bg-[#151522] p-5">
            <div>
              <h2 className="text-lg font-semibold">
                Administrator Management
              </h2>
              <p className="mt-1 text-sm text-[#C7CBD6]">
                Create and revoke administrator access.
              </p>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(event) =>
                    setNewAdminEmail(event.target.value)
                  }
                  placeholder="Administrator email address"
                  required
                  className="min-w-0 flex-1 rounded-lg border border-[#302044] bg-[#080810] px-4 py-3 text-white outline-none focus:border-[#8B2CFF]"
                />

                <Button
                  type="submit"
                  disabled={adminLoading}
                  className="bg-[#8B2CFF] text-white hover:bg-[#B45CFF]"
                >
                  {adminLoading ? "Processing..." : "Create administrator"}
                </Button>
              </div>
            </form>

            {adminMessage && (
              <p className="break-words text-sm text-[#C7CBD6]">
                {adminMessage}
              </p>
            )}

            {adminError && (
              <p className="break-words text-sm text-[#EA3943]">
                {adminError}
              </p>
            )}

            <div className="space-y-3">
              <h3 className="font-medium">Current administrators</h3>

              {adminListLoading ? (
                <p className="text-sm text-[#C7CBD6]">
                  Loading administrators...
                </p>
              ) : administrators.length === 0 ? (
                <p className="text-sm text-[#C7CBD6]">
                  No administrators found.
                </p>
              ) : (
                <div className="space-y-3">
                  {administrators.map((admin) => (
                    <div
                      key={admin.uid}
                      className="flex flex-col justify-between gap-3 rounded-lg border border-[#302044] bg-[#080810] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="break-all font-medium">
                          {admin.email || "No email"}
                        </p>
                        <p className="mt-1 text-xs capitalize text-[#C7CBD6]">
                          {admin.role.replaceAll("_", " ")}
                        </p>
                      </div>

                      {admin.uid !== user?.uid && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleRevokeAdmin(admin.uid)}
                          className="border-[#EA3943] text-[#EA3943] hover:bg-[#EA3943]/10"
                        >
                          Revoke access
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        <section className="space-y-5 rounded-xl border border-[#302044] bg-[#151522] p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold">Project Management</h2>
              <p className="mt-1 text-sm text-[#C7CBD6]">
                Review incoming project submissions.
              </p>
            </div>

            <Button
              type="button"
              onClick={loadProjectSubmissions}
              disabled={projectLoading}
              variant="outline"
              className="border-[#302044] text-white hover:bg-[#080810]"
            >
              {projectLoading ? "Refreshing..." : "Refresh submissions"}
            </Button>
          </div>

          {projectError && (
            <p className="break-words text-sm text-[#EA3943]">
              {projectError}
            </p>
          )}

          {projectLoading ? (
            <p className="text-sm text-[#C7CBD6]">
              Loading project submissions...
            </p>
          ) : projectSubmissions.length === 0 ? (
            <div className="rounded-lg border border-[#302044] bg-[#080810] p-5 text-sm text-[#C7CBD6]">
              No project submissions found.
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-[#C7CBD6]">
                Showing {projectSubmissions.length} most recent submissions.
              </p>

              {projectSubmissions.map((project) => (
                <article
                  key={project.submissionId}
                  className="space-y-4 rounded-lg border border-[#302044] bg-[#080810] p-4"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="text-base font-semibold">
                        {project.projectName}
                      </h3>
                      <p className="mt-1 text-sm text-[#C7CBD6]">
                        {project.tokenName} ({project.symbol}) · {project.chain}
                      </p>
                    </div>

                    <span className="w-fit rounded-full border border-[#8B2CFF]/50 px-3 py-1 text-xs capitalize text-[#B45CFF]">
                      {project.status.replaceAll("_", " ")}
                    </span>
                  </div>

                  <div className="grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#C7CBD6]">Contract</p>
                      <p className="break-all">{project.contract}</p>
                    </div>

                    <div>
                      <p className="text-xs text-[#C7CBD6]">Contact email</p>
                      <p className="break-all">{project.email || "Not provided"}</p>
                    </div>

                    <div>
                      <p className="text-xs text-[#C7CBD6]">Website</p>
                      {project.website ? (
                        <a
                          href={project.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all text-[#B45CFF] hover:underline"
                        >
                          {project.website}
                        </a>
                      ) : (
                        <p>Not provided</p>
                      )}
                    </div>

                    <div>
                      <p className="text-xs text-[#C7CBD6]">Submitted</p>
                      <p>
                        {project.createdAt
                          ? new Date(project.createdAt).toLocaleString()
                          : "Date unavailable"}
                      </p>
                    </div>
                  </div>

                  {(project.telegram || project.x) && (
                    <div className="flex flex-wrap gap-4 text-sm">
                      {project.telegram && (
                        <a
                          href={project.telegram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#B45CFF] hover:underline"
                        >
                          Telegram
                        </a>
                      )}

                      {project.x && (
                        <a
                          href={project.x}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#B45CFF] hover:underline"
                        >
                          X profile
                        </a>
                      )}
                    </div>
                  )}

                  <div>
                    <p className="text-xs text-[#C7CBD6]">Project description</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-[#C7CBD6]">
                      {project.description || "No description provided."}
                    </p>
                  </div>

                  <div className="border-t border-[#302044] pt-3">
                    <p className="break-all text-xs text-[#777]">
                      Submission reference: {project.submissionId}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-[#302044] bg-[#151522] p-5">
            <h2 className="font-semibold">Evidence Review</h2>
            <p className="mt-2 text-sm text-[#C7CBD6]">
              Evidence review tools will be connected in a later stage.
            </p>
          </div>

          <div className="rounded-xl border border-[#302044] bg-[#151522] p-5">
            <h2 className="font-semibold">Reviewer Management</h2>
            <p className="mt-2 text-sm text-[#C7CBD6]">
              Reviewer assignment and permissions will be connected in a later stage.
            </p>
          </div>
        </section>

        <footer className="border-t border-[#302044] pt-5 text-center text-xs text-[#777]">
          ORACLE SCREENER · Internal administration
        </footer>
      </div>
    </main>
  );
}
