
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase";
import { getProjectSubmission } from "../lib/project-management.functions";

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

export const Route = createFileRoute(
  "/admin/projects/$submissionId"
)({
  component: ProjectDetailsPage,
});

function ProjectDetailsPage() {
  const navigate = useNavigate();
  const { submissionId } = Route.useParams();

  const [submission, setSubmission] =
    useState<ProjectSubmission | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate({ to: "/admin/login" });
        return;
      }

      try {
        setLoading(true);
        setError("");

        const idToken = await user.getIdToken(true);

        const result = await getProjectSubmission({
          data: {
            idToken,
            submissionId,
          },
        });

        if (active) {
          setSubmission(result.submission);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load project submission."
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
  }, [navigate, submissionId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080810] text-white flex items-center justify-center">
        <p>Loading project details...</p>
      </main>
    );
  }

  if (error || !submission) {
    return (
      <main className="min-h-screen bg-[#080810] text-white p-6">
        <button
          onClick={() => navigate({ to: "/admin" })}
          className="text-[#B45CFF] mb-6"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-[#151522] border border-[#302044] rounded-xl p-6">
          <h1 className="text-xl font-semibold mb-2">
            Unable to load project
          </h1>
          <p className="text-[#C7CBD6]">
            {error || "Project submission not found."}
          </p>
        </div>
      </main>
    );
  }
  
  const fields = [
    ["Project name", submission.projectName],
    ["Token name", submission.tokenName],
    ["Symbol", submission.symbol],
    ["Blockchain", submission.chain],
    ["Contract address", submission.contract],
    ["Website", submission.website],
    ["Telegram", submission.telegram],
    ["X / Twitter", submission.x],
    ["Contact email", submission.email],
  ];

  return (
    <main className="min-h-screen bg-[#080810] text-white p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => navigate({ to: "/admin" })}
          className="text-[#B45CFF] hover:text-white mb-6"
        >
          ← Back to Dashboard
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-[#B45CFF] mb-2">
              ORACLE SCREENER / PROJECT MANAGEMENT
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold">
              {submission.projectName || "Project Details"}
            </h1>
            <p className="text-[#C7CBD6] mt-2">
              Submission ID: {submission.submissionId}
            </p>
          </div>

          <span className="inline-flex w-fit rounded-full border border-[#302044] bg-[#151522] px-4 py-2 text-sm">
            {submission.status.replaceAll("_", " ")}
          </span>
        </div>

        <section className="bg-[#151522] border border-[#302044] rounded-xl p-5 sm:p-6 mb-6">
          <h2 className="text-lg font-semibold mb-5">
            Project Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {fields.map(([label, value]) => (
              <div key={label}>
                <p className="text-sm text-[#C7CBD6] mb-1">
                  {label}
                </p>
                <p className="break-words">
                  {value || "Not provided"}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#151522] border border-[#302044] rounded-xl p-5 sm:p-6 mb-6">
          <h2 className="text-lg font-semibold mb-3">
            Project Description
          </h2>

          <p className="text-[#C7CBD6] whitespace-pre-wrap break-words">
            {submission.description || "No description provided."}
          </p>
        </section>

        <section className="bg-[#151522] border border-[#302044] rounded-xl p-5 sm:p-6">
          <h2 className="text-lg font-semibold mb-5">
            Submission Timeline
          </h2>

          <div className="space-y-4 text-sm">
            <div>
              <p className="text-[#C7CBD6]">Submitted</p>
              <p>
                {submission.createdAt
                  ? new Date(submission.createdAt).toLocaleString()
                  : "Date unavailable"}
              </p>
            </div>

            <div>
              <p className="text-[#C7CBD6]">Last updated</p>
              <p>
                {submission.updatedAt
                  ? new Date(submission.updatedAt).toLocaleString()
                  : "Not updated"}
              </p>
            </div>

            <div>
              <p className="text-[#C7CBD6]">Approved at</p>
              <p>
                {submission.approvedAt
                  ? new Date(submission.approvedAt).toLocaleString()
                  : "Not approved"}
              </p>
            </div>
          </div>
        </section>

        <p className="text-xs text-[#C7CBD6] mt-6">
          This page displays submitted information only. It does not
          constitute an ORACLE assessment or verification decision.
        </p>
      </div>
    </main>
  );
}
