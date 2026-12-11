
import { createFileRoute } from "@tanstack/react-router";
import {
  ShieldCheck,
  Users,
  UsersRound,
  Search,
  Info,
  LockKeyhole,
  Scale,
  Activity,
} from "lucide-react";

export const Route = createFileRoute("/intelligence")({
  component: ProjectIntelligence,
});

const principles = [
  {
    icon: UsersRound,
    title: "Professional Assessment",
    weight: "75%",
    description:
      "ORACLE team members and independent experts collaborate on one unified project assessment.",
  },
  {
    icon: Users,
    title: "Community Assessment",
    weight: "25%",
    description:
      "Open community participation contributes ratings, feedback and project reports.",
  },
];

const stages = [
  {
    number: "01",
    title: "Evidence collection",
    description:
      "Collect public project information, documentation, team disclosures and relevant evidence.",
  },
  {
    number: "02",
    title: "Collaborative review",
    description:
      "ORACLE reviewers and experts examine the evidence and agree on one professional assessment.",
  },
  {
    number: "03",
    title: "Community contribution",
    description:
      "Community feedback contributes to the community component, subject to basic anti-abuse safeguards.",
  },
  {
    number: "04",
    title: "Official publication",
    description:
      "Authorized ORACLE reviewers approve and publish the assessment with its supporting methodology.",
  },
];

function ProjectIntelligence() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 pb-10">
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          <ShieldCheck className="h-4 w-4" />
          Independent project intelligence
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Project Intelligence
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Discover what stands behind a crypto project. Explore independent
              assessments, community insights, evidence and credibility
              information.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
            <Activity className="h-4 w-4 text-primary" />
            Independent assessment framework
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="h-5 w-5 text-primary" />
              ORACLE Credibility Score
            </div>
            <span className="rounded border border-border px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              OCS
            </span>
          </div>

          <div className="mt-6">
            <div className="text-4xl font-bold tracking-tight">
              --{" "}
              <span className="text-lg font-medium text-muted-foreground">
                /100
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              No published assessments yet.
            </p>
          </div>

          <div className="mt-5 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
            Scores will only appear after sufficient evidence has been reviewed
            and an assessment officially approved.
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Scale className="h-5 w-5 text-primary" />
            Assessment distribution
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-medium">
                  Professional assessment
                </span>
                <span className="font-mono text-lg font-bold text-primary">
                  75%
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[75%] rounded-full bg-primary" />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                ORACLE team and expert collaboration.
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-medium">
                  Community assessment
                </span>
                <span className="font-mono text-lg font-bold text-emerald-500">
                  25%
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[25%] rounded-full bg-emerald-500" />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Open community feedback and contributions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">How OCS works</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Two assessment components combine to produce one transparent
            credibility score.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {principles.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-lg border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-2xl font-bold">
                    {item.weight}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="text-sm font-semibold">OCS calculation</h3>
          <div className="mt-3 overflow-x-auto">
            <p className="whitespace-nowrap font-mono text-sm sm:text-base">
              OCS = (Professional × 0.75) + (Community × 0.25)
            </p>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Both components are measured on a 0–100 scale. Missing or
            insufficient evidence will not be treated as zero. Projects without
            adequate assessment data remain UNRATED.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Verification framework</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Verification status is separate from the numerical OCS.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              name: "Verified",
              color: "text-emerald-500",
              description: "Passed ORACLE's documented review process.",
            },
            {
              name: "Under Review",
              color: "text-amber-500",
              description: "Assessment is currently in progress.",
            },
            {
              name: "Flagged",
              color: "text-red-500",
              description: "Reported concerns require attention or assessment.",
            },
            {
              name: "Unverified",
              color: "text-muted-foreground",
              description: "No completed ORACLE verification.",
            },
          ].map((status) => (
            <div
              key={status.name}
              className="rounded-lg border border-border bg-card p-4"
            >
              <div className={`text-sm font-bold ${status.color}`}>
                {status.name}
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {status.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Assessment process</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            How projects move through the ORACLE review framework.
          </p>
        </div>

        <div className="space-y-3">
          {stages.map((stage) => (
            <div
              key={stage.number}
              className="flex gap-4 rounded-lg border border-border bg-card p-4 sm:p-5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 font-mono text-sm font-bold text-primary">
                {stage.number}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold">{stage.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {stage.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <h2 className="font-semibold">Transparency and accountability</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              ORACLE assessments are independent research opinions based on
              available evidence. A Verified status or high OCS is not a
              guarantee of safety, legitimacy or investment returns. Developers
              should have an opportunity to respond to findings and request
              reassessment. Published score changes should retain their
              historical records.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-dashed border-border bg-card/50 p-6 text-center sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Search className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-lg font-bold">
          Project assessments are coming
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
          No official project assessments have been published yet. Once projects
          complete the review process, their credibility scores, findings,
          evidence and assessment histories will appear here.
        </p>
        <div className="mt-5 inline-flex items-center gap-2 text-xs text-muted-foreground">
          <LockKeyhole className="h-4 w-4" />
          Official scores require authorized ORACLE approval.
        </div>
      </section>
    </div>
  );
}
