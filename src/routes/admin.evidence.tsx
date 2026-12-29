
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { verifyAdminIdentity } from "../lib/admin-auth.functions";
import { listProjectSubmissions } from "../lib/project-management.functions";
import {
  listProjectEvidence,
  moderateEvidence,
  verifyEvidence,
} from "../lib/evidence-management.functions";

type Project = {
  submissionId: string;
  projectName: string;
  tokenName?: string;
  chain?: string;
  contract?: string;
};

type Evidence = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  category: string;
  sourceType: string;
  collectionMethod: string;
  sourceUrl: string | null;
  submittedBy: string | null;
  collectedAt: string | null;
  createdAt?: string | null;
  verificationStatus: string;
  reviewStatus: string;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewReason?: string | null;
  verifiedBy: string | null;
  verifiedAt: string | null;
  verificationReason?: string | null;
  notes: string | null;
  updatedAt?: string | null;
};

type Decision = "accepted" | "rejected" | "disputed";

export const Route = createFileRoute("/admin/evidence")({
  component: EvidenceReviewPage,

  errorComponent: ({ error }) => (
    <main className="min-h-screen bg-[#080810] p-6 text-white">
      <h2 className="mb-4 text-xl font-bold text-red-400">
        Evidence Review Error
      </h2>
      <pre className="whitespace-pre-wrap break-words text-sm text-[#C7CBD6]">
        {error.message}
      </pre>
    </main>
  ),
});

function EvidenceReviewPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [idToken, setIdToken] = useState("");
  const [role, setRole] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [evidenceLoading, setEvidenceLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState("");

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        await navigate({ to: "/admin/login" });
        return;
      }

      try {
        const token = await user.getIdToken(true);

        const identity = await verifyAdminIdentity({
          data: { idToken: token },
        });

        if (!identity.ok) {
          throw new Error("Administrator authentication failed.");
        }

        const identityRole =
          (identity as { role?: string }).role || "";

        const result = await listProjectSubmissions({
          data: { idToken: token },
        });

        if (!result.ok) {
          throw new Error("Could not load project submissions.");
        }

        if (active) {
          setIdToken(token);
          setRole(identityRole);

          setProjects(
            Array.isArray(result.submissions)
              ? (result.submissions as Project[])
              : []
          );
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load Evidence Review."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [navigate]);

  async function loadEvidence(projectId: string) {
    setSelectedProject(projectId);
    setEvidence([]);
    setError("");
    setNotice("");

    if (!projectId || !idToken) return;

    setEvidenceLoading(true);

    try {
      const result = await listProjectEvidence({
        data: { idToken, projectId },
      });

      if (!result.ok) {
        throw new Error("Could not load project evidence.");
      }

      setEvidence(
        Array.isArray(result.evidence)
          ? (result.evidence as Evidence[])
          : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load evidence."
      );
    } finally {
      setEvidenceLoading(false);
    }
  }

  async function handleModeration(
    item: Evidence,
    decision: Decision
  ) {
    if (actionLoading) return;

    let reason = "";

    if (decision !== "accepted") {
      const enteredReason = window.prompt(
        `Enter the reason for ${decision} this evidence:`
      );

      if (enteredReason === null) return;

      reason = enteredReason.trim();

      if (!reason) {
        setError("A reason is required for this decision.");
        return;
      }
    } else {
      const enteredReason = window.prompt(
        "Optional: Enter a reason for accepting this evidence."
      );

      if (enteredReason === null) return;

      reason = enteredReason.trim();
    }

    setActionLoading(item.id);
    setError("");
    setNotice("");

    try {
      const result = await moderateEvidence({
        data: {
          idToken,
          evidenceId: item.id,
          decision,
          reason,
        },
      });

      if (!result.ok) {
        throw new Error("Moderation action failed.");
      }

      await loadEvidence(selectedProject);

      setNotice(`Evidence successfully ${decision}.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete moderation."
      );
    } finally {
      setActionLoading("");
    }
  }

  async function handleVerification(item: Evidence) {
    if (actionLoading) return;

    const reason = window.prompt(
      "Explain why this evidence has been verified:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setError("A verification reason is required.");
      return;
    }

    setActionLoading(item.id);
    setError("");
    setNotice("");

    try {
      const result = await verifyEvidence({
        data: {
          idToken,
          evidenceId: item.id,
          reason: reason.trim(),
        },
      });

      if (!result.ok) {
        throw new Error("Evidence verification failed.");
      }

      await loadEvidence(selectedProject);

      setNotice("Evidence successfully verified.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to verify evidence."
      );
    } finally {
      setActionLoading("");
    }
  }

  async function handleLogout() {
    await signOut(auth);
    await navigate({ to: "/admin/login" });
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080810] p-6 text-white">
        Loading Evidence Review...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080810] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Evidence Review</h1>
            <p className="mt-2 text-sm text-[#C7CBD6]">
              Inspect, moderate and verify evidence submitted for ORACLE projects.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate({ to: "/admin" })}
              className="rounded-lg border border-[#302044] px-4 py-2 text-sm"
            >
              Admin Dashboard
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-[#8B2CFF] px-4 py-2 text-sm font-semibold"
            >
              Sign Out
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-6 rounded-lg border border-green-500/40 bg-green-500/10 p-4 text-sm text-green-300">
            {notice}
          </div>
        )}

        <section className="mb-8 rounded-xl border border-[#302044] bg-[#151522] p-5">
          <h2 className="mb-4 text-lg font-semibold">
            Select Project
          </h2>

          <select
            value={selectedProject}
            onChange={(event) => loadEvidence(event.target.value)}
            className="w-full rounded-lg border border-[#302044] bg-[#080810] p-3 text-white"
          >
            <option value="">Choose a project</option>

            {projects.map((project) => (
              <option
                key={project.submissionId}
                value={project.submissionId}
              >
                {project.projectName}
              </option>
            ))}
          </select>

          <p className="mt-3 text-xs text-[#C7CBD6]">
            {projects.length} project(s) available.
          </p>
        </section>

        {selectedProject && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Submitted Evidence
              </h2>

              <span className="text-sm text-[#C7CBD6]">
                {evidence.length} record(s)
              </span>
            </div>

            {evidenceLoading ? (
              <p className="text-[#C7CBD6]">Loading evidence...</p>
            ) : evidence.length === 0 ? (
              <div className="rounded-xl border border-[#302044] bg-[#151522] p-6 text-center text-[#C7CBD6]">
                No evidence records found for this project.
              </div>
            ) : (
              <div className="space-y-4">
                {evidence.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[#302044] bg-[#151522] p-5"
                  >
                    <div className="flex flex-wrap justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#C7CBD6]">
                          {item.description}
                        </p>
                      </div>

                      <span className="h-fit rounded-full border border-[#302044] px-3 py-1 text-xs">
                        {item.reviewStatus}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                      <p>Category: {item.category}</p>
                      <p>Source: {item.sourceType}</p>
                      <p>Collection method: {item.collectionMethod}</p>
                      <p>Verification: {item.verificationStatus}</p>
                      <p>Submitted by: {item.submittedBy || "Not available"}</p>
                      <p>
                        Collected:{" "}
                        {item.collectedAt
                          ? new Date(item.collectedAt).toLocaleString()
                          : "Not available"}
                      </p>
                    </div>

                    {item.sourceUrl && (
                      <p className="mt-4 break-all text-sm">
                        Evidence source:{" "}
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#B45CFF] underline"
                        >
                          Open source
                        </a>
                      </p>
                    )}

                    {item.notes && (
                      <p className="mt-3 text-sm text-[#C7CBD6]">
                        Notes: {item.notes}
                      </p>
                    )}

                    {item.reviewedBy && (
                      <div className="mt-4 rounded-lg bg-[#080810] p-3 text-sm">
                        <p>Reviewed by: {item.reviewedBy}</p>
                        <p>
                          Review date:{" "}
                          {item.reviewedAt
                            ? new Date(item.reviewedAt).toLocaleString()
                            : "Not available"}
                        </p>
                        {item.reviewReason && (
                          <p className="mt-2">
                            Review reason: {item.reviewReason}
                          </p>
                        )}
                      </div>
                    )}

                    {item.verifiedBy && (
                      <div className="mt-3 rounded-lg bg-[#080810] p-3 text-sm">
                        <p>Verified by: {item.verifiedBy}</p>
                        <p>
                          Verification date:{" "}
                          {item.verifiedAt
                            ? new Date(item.verifiedAt).toLocaleString()
                            : "Not available"}
                        </p>
                        {item.verificationReason && (
                          <p className="mt-2">
                            Verification reason: {item.verificationReason}
                          </p>
                        )}
                      </div>
                    )}

                    {item.reviewStatus === "pending" && (
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          disabled={!!actionLoading}
                          onClick={() => handleModeration(item, "accepted")}
                          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold disabled:opacity-50"
                        >
                          {actionLoading === item.id ? "Processing..." : "Accept"}
                        </button>

                        <button
                          disabled={!!actionLoading}
                          onClick={() => handleModeration(item, "rejected")}
                          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold disabled:opacity-50"
                        >
                          Reject
                        </button>

                        <button
                          disabled={!!actionLoading}
                          onClick={() => handleModeration(item, "disputed")}
                          className="rounded-lg border border-yellow-500 px-4 py-2 text-sm font-semibold text-yellow-400 disabled:opacity-50"
                        >
                          Dispute
                        </button>
                      </div>
                    )}

                    {item.reviewStatus === "accepted" &&
                      item.verificationStatus !== "verified" &&
                      role !== "evidence_moderator" && (
                        <div className="mt-5">
                          <button
                            disabled={!!actionLoading}
                            onClick={() => handleVerification(item)}
                            className="rounded-lg bg-[#8B2CFF] px-4 py-2 text-sm font-semibold disabled:opacity-50"
                          >
                            {actionLoading === item.id
                              ? "Processing..."
                              : "Verify Evidence"}
                          </button>
                        </div>
                      )}

                    <p className="mt-4 text-xs text-[#8F8F9F]">
                      Evidence ID: {item.id}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
