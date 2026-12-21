import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  Info,
  Link as LinkIcon,
  ListChecks,
  Scale,
  Send,
  ShieldCheck,
} from "lucide-react";

import {
  EVIDENCE_SOURCE_TYPES,
  validateEvidenceDraft,
  type EvidenceDraft,
  type EvidenceSourceType,
} from "../lib/evidence";
import { pageHead } from "../lib/metadata";
import { OCS_WEIGHTS } from "../lib/ocs";
import { getProjectById } from "../lib/projects";
import { PROFESSIONAL_CATEGORIES } from "../lib/professional-assessment";
import { Button } from "@/components/ui/button";
import { SampleTag } from "@/components/oracle/ui";

type EvidenceSearch = { project?: string };

export const Route = createFileRoute("/evidence-submit")({
  validateSearch: (search: Record<string, unknown>): EvidenceSearch => ({
    ...(typeof search["project"] === "string" ? { project: search["project"] } : {}),
  }),
  head: () =>
    pageHead(
      "Submit Evidence",
      "Validate an ORACLE SCREENER evidence draft locally and review the evidence lifecycle, quality standards and assessment methodology."
    ),
  component: EvidenceSubmission,
});

const sourceTypeLabels: Record<EvidenceSourceType, string> = {
  blockchain_explorer: "Blockchain explorer",
  dexscreener: "DexScreener",
  github: "GitHub",
  official_website: "Official website",
  audit_report: "Audit report",
  document: "Document",
  community_report: "Community report",
  other: "Other",
};

const lifecycleStages = [
  {
    name: "Submitted",
    description:
      "A contributor prepares an evidence item with its source, context and explanation.",
  },
  {
    name: "Pending Review",
    description:
      "The registered evidence awaits authenticity, relevance, completeness and reliability checks.",
  },
  {
    name: "Reviewed",
    description:
      "A reviewer has examined the evidence and documented its findings, limitations or rejection reasons.",
  },
  {
    name: "Verified",
    description:
      "The evidence has passed ORACLE's documented verification process for a specified date and scope.",
  },
  {
    name: "Assessment Eligible",
    description:
      "Accepted, verified evidence satisfies the assessment-integrity requirements and may support an official assessment.",
  },
] as const;

const qualityLevels = [
  {
    level: "A",
    name: "Primary and independently verifiable",
    examples:
      "On-chain transactions, verified contract source code, official records and reproducible technical results.",
    limitation:
      "Strong provenance does not remove the need to examine relevance, scope, context and recency.",
  },
  {
    level: "B",
    name: "Credible supporting documentation",
    examples:
      "Independent audit reports, established public research, verifiable professional records and published technical documentation.",
    limitation:
      "The issuer, scope, date and methodology still require review; an audit alone does not establish security.",
  },
  {
    level: "C",
    name: "Self-reported information",
    examples:
      "Project team statements, official marketing material, project-published roadmaps and developer claims.",
    limitation:
      "Self-reported claims require independent corroboration before they can support significant conclusions.",
  },
  {
    level: "D",
    name: "Uncorroborated reports",
    examples:
      "Anonymous allegations, unsupported social media claims, unverified screenshots and community submissions without supporting sources.",
    limitation:
      "May initiate an investigation, but must not independently establish an adverse finding.",
  },
] as const;

function EvidenceSubmission() {
  const search = Route.useSearch();
  const selectedProject = getProjectById(search.project);
  const [form, setForm] = useState({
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

    if (!selectedProject) {
      setErrors(["A valid project reference is required."]);
      setSubmitted(false);
      return;
    }

    const draft: EvidenceDraft = {
      ...form,
      projectId: selectedProject.id,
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

    setSubmitted(true);
  }

  const inputClass =
    "mt-2 w-full rounded-md border border-border bg-background px-3 py-3 text-sm outline-hidden transition focus:border-primary focus-visible:ring-2 focus-visible:ring-ring/20";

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

      <div className="flex gap-3 rounded-lg border border-border bg-card p-4 sm:p-5">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div className="min-w-0 space-y-2">
          <h2 className="text-sm font-semibold text-foreground">
            Local validation only
          </h2>
          <p className="text-xs leading-5 text-muted-foreground">
            This page checks your entries in your browser. Your draft is not
            stored, transmitted or submitted to ORACLE, and no evidence record,
            review status, verification status or score is created.
          </p>
          <p className="text-xs leading-5 text-muted-foreground">
            Evidence contributions are not official findings. In a connected
            submission workflow, every item would start unverified and pending
            review before it could support an official assessment.
          </p>
        </div>
      </div>

      {selectedProject ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <section
            aria-labelledby="evidence-project-title"
            className="rounded-lg border border-primary/30 bg-card p-5 sm:p-7"
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-hover">
                  Selected project
                </p>
                <h2 id="evidence-project-title" className="mt-2 break-words text-xl font-semibold">
                  {selectedProject.name}
                </h2>
                <p className="mt-3 break-all font-mono text-xs leading-5 text-muted-foreground">
                  Project ID: <span className="text-foreground" data-testid="evidence-project-id">{selectedProject.id}</span>
                </p>
              </div>
              <SampleTag />
            </div>
            <div className="mt-5 space-y-2 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
              <p>
                Evidence is intended to support assessment of {selectedProject.name}.
              </p>
              <p>
                Submission does not guarantee acceptance, verification or a particular score.
              </p>
            </div>
          </section>

          <section className="space-y-5 rounded-lg border border-border bg-card p-5 sm:p-7">
            <div className="flex items-center gap-2 border-b border-border pb-4">
              <FileCheck2 className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">Evidence information</h2>
            </div>

            <div>
            <label htmlFor="evidence-title" className="text-sm font-medium">
              Evidence title
            </label>
            <input
              id="evidence-title"
              required
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. Public smart contract source code"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="evidence-description" className="text-sm font-medium">
              Description of finding
            </label>
            <textarea
              id="evidence-description"
              required
              rows={5}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Explain what the evidence demonstrates and why it matters..."
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="assessment-category" className="text-sm font-medium">
              Assessment category
            </label>
            <select
              id="assessment-category"
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              className={inputClass}
            >
              {PROFESSIONAL_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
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
            <label htmlFor="source-type" className="text-sm font-medium">
              Source type
            </label>
            <select
              id="source-type"
              value={form.sourceType}
              onChange={(e) => updateField("sourceType", e.target.value)}
              className={inputClass}
            >
              {EVIDENCE_SOURCE_TYPES.map((sourceType) => (
                <option key={sourceType} value={sourceType}>
                  {sourceTypeLabels[sourceType]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="source-url" className="text-sm font-medium">
              Source URL
            </label>
            <input
              id="source-url"
              required
              type="url"
              value={form.sourceUrl}
              onChange={(e) => updateField("sourceUrl", e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="submitter-id" className="text-sm font-medium">
              Submitter ID
            </label>
            <input
              id="submitter-id"
              required
              value={form.submittedBy}
              onChange={(e) => updateField("submittedBy", e.target.value)}
              placeholder="Your registered ORACLE user ID"
              className={inputClass}
            />
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              This temporary field is included for draft validation only. It is
              not transmitted or used to create an authenticated identity.
            </p>
          </div>

          <div>
            <label htmlFor="evidence-notes" className="text-sm font-medium">
              Additional notes (optional)
            </label>
            <textarea
              id="evidence-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder="Add context, limitations or relevant observations..."
              className={inputClass}
            />
          </div>
        </section>

        {errors.length > 0 && (
          <div
            role="alert"
            className="space-y-2 rounded-lg border border-down/30 bg-down/5 p-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-down">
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
          <div
            role="status"
            className="flex gap-3 rounded-lg border border-up/30 bg-up/5 p-4"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-up" />
            <div>
              <p className="text-sm font-semibold text-up">
                Draft validated locally.
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Your entries passed browser validation only. Nothing was stored
                or transmitted, and no evidence, verification or assessment
                record was created.
              </p>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <Send className="h-4 w-4" />
          Validate evidence submission
        </button>
        </form>
      ) : (
        <section
          aria-labelledby="project-reference-title"
          role="alert"
          className="rounded-lg border border-warning/40 bg-card p-5 sm:p-7"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
            <div className="min-w-0">
              <h2 id="project-reference-title" className="font-semibold">
                A valid project reference is required
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {search.project
                  ? "The project reference in this link is not recognized. No evidence draft can be validated for it."
                  : "Open a project’s detail page and select Contribute Evidence. This form does not accept a manually entered Project ID."}
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Nothing has been stored, transmitted or submitted.
              </p>
              <Button asChild className="mt-5 w-full sm:w-auto">
                <Link to="/projects">Choose a project</Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="lifecycle-title" className="space-y-4 pt-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            <ListChecks className="h-4 w-4" />
            Evidence &amp; review transparency
          </div>
          <h2 id="lifecycle-title" className="text-xl font-semibold tracking-tight">
            Evidence lifecycle
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            These stages explain the intended official review process. This
            local form does not register evidence or advance any stage.
          </p>
        </div>

        <ol className="overflow-hidden rounded-lg border border-border bg-card">
          {lifecycleStages.map((stage, index) => (
            <li
              key={stage.name}
              className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 border-b border-border p-4 last:border-b-0 sm:grid-cols-[2.5rem_minmax(0,1fr)] sm:px-5"
            >
              <span className="grid h-8 w-8 place-items-center rounded-md border border-primary/30 bg-primary/10 font-mono text-xs font-semibold text-primary-hover">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-foreground">
                  {stage.name}
                </h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {stage.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="quality-title" className="space-y-4">
        <div className="space-y-2">
          <h2 id="quality-title" className="text-xl font-semibold tracking-tight">
            Evidence quality levels
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Quality levels describe the nature and reliability of source
            material. They are not numerical scores.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {qualityLevels.map((quality) => (
            <article
              key={quality.level}
              className="min-w-0 rounded-lg border border-border bg-card p-5"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-primary/30 bg-primary/10 font-mono text-sm font-semibold text-primary-hover">
                  {quality.level}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold leading-5 text-foreground">
                    Level {quality.level} — {quality.name}
                  </h3>
                </div>
              </div>
              <div className="mt-4 space-y-3 text-xs leading-5 text-muted-foreground">
                <p>
                  <span className="font-semibold text-foreground">Examples: </span>
                  {quality.examples}
                </p>
                <p>
                  <span className="font-semibold text-foreground">Limitation: </span>
                  {quality.limitation}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="rounded-lg border border-border bg-card p-4 text-xs leading-5 text-muted-foreground">
          Multiple copies of the same underlying source do not count as
          independent corroboration.
        </p>
      </section>

      <section aria-labelledby="assessment-title" className="space-y-4">
        <div className="flex items-center gap-2">
          <Scale className="h-5 w-5 text-primary" />
          <h2 id="assessment-title" className="text-xl font-semibold tracking-tight">
            Professional assessment categories
          </h2>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          These weights apply within the Professional Assessment. Authorized
          team members and experts collaborate on one professional assessment.
        </p>

        <div className="overflow-hidden rounded-lg border border-border bg-card">
          {PROFESSIONAL_CATEGORIES.map((category) => (
            <article
              key={category.id}
              className="grid gap-2 border-b border-border p-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-5 sm:px-5"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-foreground">
                  {category.name}
                </h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {category.description}
                </p>
              </div>
              <span className="w-fit rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-xs font-semibold text-primary-hover">
                {category.weight}%
              </span>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="ocs-title"
        className="space-y-5 rounded-lg border border-border bg-card p-5 sm:p-7"
      >
        <div>
          <h2 id="ocs-title" className="text-xl font-semibold tracking-tight">
            ORACLE Credibility Score formula
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            OCS combines two independently assessed components, each scored on
            a scale of 0–100.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-background p-4">
            <p className="text-xs text-muted-foreground">Professional Assessment</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
              {OCS_WEIGHTS.professional * 100}%
            </p>
          </div>
          <div className="rounded-md border border-border bg-background p-4">
            <p className="text-xs text-muted-foreground">Community Assessment</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
              {OCS_WEIGHTS.community * 100}%
            </p>
          </div>
        </div>

        <p className="overflow-x-auto rounded-md border border-primary/25 bg-primary/5 p-4 font-mono text-xs leading-6 text-foreground sm:text-sm">
          OCS = (Professional Score × {OCS_WEIGHTS.professional}) + (Community
          Score × {OCS_WEIGHTS.community})
        </p>

        <div className="rounded-md border border-warning/40 bg-warning/5 p-4">
          <h3 className="font-mono text-sm font-semibold text-warning">UNRATED</h3>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            OCS remains UNRATED when either component is unavailable,
            insufficient or ineligible for publication, when professional
            approval is missing, or when minimum valid community rating
            requirements have not been met. Missing evidence is never converted
            into a zero score; a partial score is not published.
          </p>
        </div>
      </section>

      <p className="text-center text-xs leading-5 text-muted-foreground">
        Evidence submissions do not automatically influence ORACLE Credibility
        Scores. Official assessments require independent review, sufficient
        eligible evidence and authorized approval.
      </p>
    </div>
  );
}
