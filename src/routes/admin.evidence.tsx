import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { verifyAdminIdentity } from "../lib/admin-auth.functions";
import {
  listProjectSubmissions,
} from "../lib/project-management.functions";
import {
  listProjectEvidence,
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
  verificationStatus: string;
  reviewStatus: string;
  verifiedBy: string | null;
  verifiedAt: string | null;
  notes: string | null;
};

export const Route = createFileRoute("/admin/evidence")({
  component: EvidenceReviewPage,
});

function EvidenceReviewPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [idToken, setIdToken] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [evidenceLoading, setEvidenceLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        await navigate({ to: "/admin/login" });
        return;
      }

      try {
        const token = await user.getIdToken(true);
        await verifyAdminIdentity({ data: { idToken: token } });

        setIdToken(token);

        const result = await listProjectSubmissions({
          data: { idToken: token },
        });

        if (!result.ok) {
          throw new Error("Could not load projects.");
        }

        setProjects(result.projects as Project[]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load evidence review.",
        );
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  async function loadEvidence(projectId: string) {
    setSelectedProject(projectId);
    setEvidence([]);
    setError("");

    if (!projectId) return;

    setEvidenceLoading(true);

    try {
      const result = await listProjectEvidence({
        data: {
          idToken,
          projectId,
        },
      });

      if (!result.ok) {
        throw new Error("Could not load project evidence.");
      }

      setEvidence(result.evidence as Evidence[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load evidence.",
      );
    } finally {
      setEvidenceLoading(false);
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
            <h1 className="text-2xl font-bold">
              Evidence Review
            </h1>
            <p className="mt-2 text-sm text-[#C7CBD6]">
              Inspect evidence submitted for ORACLE projects.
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

        <section className="mb-8 rounded-xl border border-[#302044] bg-[#151522] p-5">
          <h2 className="mb-4 text-lg font-semibold">
            Select Project
          </h2>

          <select
            value={selectedProject}
            onChange={(event) =>
              loadEvidence(event.target.value)
            }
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
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">
                Submitted Evidence
              </h2>

              <span className="text-sm text-[#C7CBD6]">
                {evidence.length} record(s)
              </span>
            </div>

            {evidenceLoading ? (
              <p className="text-[#C7CBD6]">
                Loading evidence...
              </p>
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
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold">
                          {item.title}
                        </h3>

                        <p className="mt-2 text-sm text-[#C7CBD6]">
                          {item.description}
                        </p>
                      </div>

                      <span className="rounded-full border border-[#302044] px-3 py-1 text-xs">
                        {item.reviewStatus}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                      <p>
                        <span className="text-[#8F8F9F]">
                          Category:
                        </span>{" "}
                        {item.category}
                      </p>

                      <p>
                        <span className="text-[#8F8F9F]">
                          Source:
                        </span>{" "}
                        {item.sourceType}
                      </p>

                      <p>
                        <span className="text-[#8F8F9F]">
                          Collection method:
                        </span>{" "}
                        {item.collectionMethod}
                      </p>

                      <p>
                        <span className="text-[#8F8F9F]">
                          Verification:
                        </span>{" "}
                        {item.verificationStatus}
                      </p>

                      <p>
                        <span className="text-[#8F8F9F]">
                          Submitted by:
                        </span>{" "}
                        {item.submittedBy || "Not available"}
                      </p>

                      <p>
                        <span className="text-[#8F8F9F]">
                          Collected:
                        </span>{" "}
                        {item.collectedAt
                          ? new Date(item.collectedAt).toLocaleString()
                          : "Not available"}
                      </p>
                    </div>

                    {item.sourceUrl && (
                      <p className="mt-4 break-all text-sm">
                        <span className="text-[#8F8F9F]">
                          Evidence source:
                        </span>{" "}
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
