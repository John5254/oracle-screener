
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  FileCheck2,
  ShieldCheck,
  Link as LinkIcon,
  Send,
  Info,
  AlertCircle,
} from "lucide-react";

import {
  validateEvidenceDraft,
  INITIAL_EVIDENCE_STATUS,
  type EvidenceDraft,
} from "../lib/evidence";

export const Route = createFileRoute("/evidence-submit")({
  component: EvidenceSubmission,
});

const categories = [
  { value: "team_transparency", label: "Team transparency" },
  { value: "contract_security", label: "Smart contract security" },
  { value: "liquidity_conditions", label: "Liquidity conditions" },
  {
    value: "documentation_transparency",
    label: "Documentation and transparency",
  },
  {
    value: "community_accountability",
    label: "Community accountability",
  },
] as const;

function EvidenceSubmission() {
  const [form, setForm] = useState({
    projectId: "",
    title: "",
    description: "",
    category: "team_transparency",
    sourceType: "official_website",
    sourceUrl: "",
    submittedBy: "",
    notes: "",
  });

  const [errors, setErrors] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  function updateField(field: string, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors([]);
    setSubmitted(false);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const draft: EvidenceDraft = {
      ...form,
      category: form.category as EvidenceDraft["category"],
      sourceType: form.sourceType as EvidenceDraft["sourceType"],
      collectionMethod: "reviewer",
      storagePath: null,
      collectedAt: new Date().toISOString(),
    };

    const validationErrors = validateEvidenceDraft(draft);

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Frontend demonstration only. Nothing is saved to a database yet.
    console.log("Evidence submission draft:", {
      ...draft,
      ...INITIAL_EVIDENCE_STATUS,
    });

    setSubmitted(true);
  }

  const inputClass =
    "mt-2 w-full rounded-md border border-border bg-background px-3 py-3 text-sm outline-none transition focus:border-primary";

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 pb-12">
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          <ShieldCheck className="h-4 w-4" />
          ORACLE evidence center
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Submit Evidence
        </h1>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Contribute verifiable information to ORACLE's independent project
          intelligence and assessment process.
        </p>
      </section>

      <div className="flex gap-3 rounded-lg border border-border bg-card p-4">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <p className="text-xs leading-5 text-muted-foreground">
          Submissions are evidence contributions, not official findings.
          Every submission starts unverified and must be reviewed before
          it can support an official assessment.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="space-y-5 rounded-lg border border-border bg-card p-5 sm:p-7">
          <div className="flex items-center gap-2 border-b border-border pb-4">
            <FileCheck2 className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Evidence information</h2>
          </div>

          <div>
            <label className="text-sm font-medium">Project ID</label>
            <input
              required
              value={form.projectId}
              onChange={(e) => updateField("projectId", e.target.value)}
              placeholder="Enter the project's registered ID"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Evidence title</label>
            <input
              required
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. Public smart contract source code"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Description of finding</label>
            <textarea
              required
              rows={5}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Explain what the evidence demonstrates and why it matters..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Assessment category</label>
            <select
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              className={inputClass}
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="space-y-5 rounded-lg border border-border bg-card p-5 sm:p-7">
          <div className="flex items-center gap-2 border-b border-border pb-4">
            <LinkIcon className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Evidence source</h2>
          </div>

          <div>
            <label className="text-sm font-medium">Source type</label>
            <select
              value={form.sourceType}
              onChange={(e) => updateField("sourceType", e.target.value)}
              className={inputClass}
            >
              <option value="official_website">Official website</option>
              <option value="blockchain_explorer">Blockchain explorer</option>
              <option value="github">GitHub</option>
              <option value="audit_report">Audit report</option>
              <option value="document">Document</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium">Source URL</label>
            <input
              required
              type="url"
              value={form.sourceUrl}
              onChange={(e) => updateField("sourceUrl", e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Submitter ID</label>
            <input
              required
              value={form.submittedBy}
              onChange={(e) => updateField("submittedBy", e.target.value)}
              placeholder="Your registered ORACLE user ID"
              className={inputClass}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              This is a temporary field. We will replace it with the
              authenticated user's identity when Firebase authentication
              is connected.
            </p>
          </div>

          <div>
            <label className="text-sm font-medium">Additional notes (optional)</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder="Add context, limitations or relevant observations..."
              className={inputClass}
            />
          </div>
        </section>

        {errors.length > 0 && (
          <div className="space-y-2 rounded-lg border border-red-500/30 bg-red-500/5 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-red-500">
              <AlertCircle className="h-4 w-4" />
              Please correct these issues
            </div>
            {errors.map((error, index) => (
              <p key={index} className="text-xs text-muted-foreground">
                {error}
              </p>
            ))}
          </div>
        )}

        {submitted && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
            <p className="text-sm font-semibold text-emerald-500">
              Draft validated successfully.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              This is a frontend demonstration. The evidence has not been
              saved or submitted to ORACLE's database.
            </p>
          </div>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <Send className="h-4 w-4" />
          Validate evidence submission
        </button>
      </form>

      <p className="text-center text-xs leading-5 text-muted-foreground">
        Evidence submissions do not automatically influence ORACLE Credibility
        Scores. Official assessments require independent review and authorized
        approval.
      </p>
    </div>
  );
}
