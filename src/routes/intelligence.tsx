import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  Check,
  FileCheck2,
  FileSearch,
  History,
  Info,
  LockKeyhole,
  Scale,
  ShieldCheck,
  Users,
  UsersRound,
} from "lucide-react";

export const Route = createFileRoute("/intelligence")({
  head: () => ({
    meta: [
      { title: "Project Intelligence | ORACLE SCREENER" },
      {
        name: "description",
        content:
          "Explore ORACLE SCREENER's evidence-led assessment methodology, verification standards and accountability process.",
      },
    ],
  }),
  component: ProjectIntelligence,
});

const professionalCategories = [
  {
    name: "Team transparency",
    weight: 20,
    description: "Identity disclosures, leadership transparency, experience and accountability.",
  },
  {
    name: "Smart contract security",
    weight: 25,
    description: "Contract risks, permissions, vulnerabilities and security review evidence.",
  },
  {
    name: "Liquidity conditions",
    weight: 20,
    description: "Liquidity depth, concentration, lock conditions and withdrawal risks.",
  },
  {
    name: "Documentation and transparency",
    weight: 15,
    description: "Quality, consistency and accessibility of project documentation and disclosures.",
  },
  {
    name: "Community accountability",
    weight: 20,
    description: "Communication, responsiveness, governance transparency and accountability.",
  },
] as const;

const evidenceLevels = [
  {
    level: "A",
    title: "Primary and independently verifiable",
    examples:
      "On-chain transactions, verified contract source code, official records and reproducible technical results.",
    note: "Strong source material still needs relevance, context and reviewer examination.",
  },
  {
    level: "B",
    title: "Credible supporting documentation",
    examples:
      "Independent audit reports, established public research, verifiable professional records and technical documentation.",
    note: "Scope, date, independence and limitations must be considered.",
  },
  {
    level: "C",
    title: "Self-reported information",
    examples:
      "Project team statements, official marketing material, project-published roadmaps and developer claims.",
    note: "Claims are not independently established by publication alone.",
  },
  {
    level: "D",
    title: "Uncorroborated reports",
    examples:
      "Anonymous allegations, unsupported social posts, unverified screenshots and community submissions without sources.",
    note: "May initiate an inquiry, but cannot independently establish an adverse finding.",
  },
] as const;

const reviewStates = [
  {
    name: "Pending",
    description: "Submitted or collected; not yet accepted for assessment use.",
    color: "text-[#C7CBD6]",
  },
  {
    name: "Accepted",
    description: "Reviewed as relevant evidence; this does not by itself establish a conclusion.",
    color: "text-[#16C784]",
  },
  {
    name: "Rejected",
    description: "Not accepted for assessment use; the reason should be recorded.",
    color: "text-[#EA3943]",
  },
  {
    name: "Disputed",
    description: "Its accuracy, interpretation or relevance is contested and needs consideration.",
    color: "text-[#C7CBD6]",
  },
] as const;

const verificationStates = [
  {
    name: "Unverified",
    description: "The evidence source has not completed verification.",
  },
  {
    name: "Partially verified",
    description: "Some checks are complete; unresolved limitations remain.",
  },
  {
    name: "Verified",
    description:
      "The evidence record has verification details; this is not a project safety verdict.",
  },
] as const;

const projectStatuses = [
  {
    name: "Verified",
    color: "text-[#16C784]",
    description:
      "Passed the documented ORACLE verification process within a defined scope and as of a stated date. It is not a blanket or permanent assurance.",
  },
  {
    name: "Under Review",
    color: "text-[#C7CBD6]",
    description:
      "An assessment is in progress. No completed verification or official score is implied.",
  },
  {
    name: "Flagged",
    color: "text-[#EA3943]",
    description:
      "A material concern was reported or identified and needs attention or further assessment. A flag does not establish fraud.",
  },
  {
    name: "Unverified",
    color: "text-[#C7CBD6]",
    description:
      "No completed ORACLE verification is recorded. This status is not itself a negative finding.",
  },
] as const;

const accountabilityStages = [
  {
    title: "Evidence collection",
    description:
      "Gather public-source material and submissions, register their origin and connect them to the relevant assessment area.",
  },
  {
    title: "Professional review",
    description:
      "Authorized reviewers examine relevant evidence, document reasoning and distinguish observations from conclusions.",
  },
  {
    title: "Developer response",
    description:
      "Give developers a fair opportunity to address material findings, submit evidence and identify factual errors.",
  },
  {
    title: "Reassessment",
    description:
      "Consider responses and new evidence; record corrections, limitations and the reassessment outcome.",
  },
  {
    title: "Authorized approval",
    description:
      "Only an authorized ORACLE reviewer may approve an official professional score for publication.",
  },
  {
    title: "Publication and score history",
    description:
      "Publish the approved assessment with its scope, methodology version, evidence references and traceable history.",
  },
] as const;

function SectionHeading({
  id,
  eyebrow,
  title,
  description,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-3xl">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B45CFF]">
        {eyebrow}
      </p>
      <h2 id={id} className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-[#C7CBD6]">{description}</p>
    </div>
  );
}

function ProjectIntelligence() {
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-8 pb-10 text-white sm:space-y-10">
      <header className="overflow-hidden border border-[#302044] bg-[#151522]">
        <div className="p-5 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B45CFF]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Independent project intelligence
            <span className="h-1 w-1 rounded-full bg-[#302044]" aria-hidden="true" />
            Evidence-led assessment
          </div>
          <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.65fr)] lg:items-end">
            <div className="min-w-0">
              <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Research grounded in evidence. Accountable by design.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-[#C7CBD6] sm:text-base sm:leading-7">
                ORACLE SCREENER evaluates publicly available information about digital asset
                projects, documents material findings and communicates evidence-based assessments. A
                listing or market signal is not an assessment.
              </p>
            </div>
            <div className="flex items-start gap-3 border border-[#302044] bg-[#080810] p-4 sm:p-5">
              <Activity className="mt-0.5 h-5 w-5 shrink-0 text-[#8B2CFF]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-white">Institutional standard</p>
                <p className="mt-1 text-xs leading-5 text-[#C7CBD6]">
                  No evidence, no assessment. No sufficient evidence, no published score.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="grid gap-px border-t border-[#302044] bg-[#302044] sm:grid-cols-3">
          {[
            ["01", "Evidence before conclusions"],
            ["02", "Independent review"],
            ["03", "Transparent accountability"],
          ].map(([number, principle]) => (
            <div key={number} className="flex items-center gap-3 bg-[#151522] px-5 py-4">
              <span className="font-mono text-xs text-[#B45CFF]">{number}</span>
              <span className="text-xs font-medium text-[#C7CBD6]">{principle}</span>
            </div>
          ))}
        </div>
      </header>

      <section aria-labelledby="ocs-heading" className="space-y-4">
        <SectionHeading
          id="ocs-heading"
          eyebrow="Methodology"
          title="ORACLE Credibility Score (OCS)"
          description="One weighted score combines a professional assessment with a separate community assessment. Both components must meet their publication requirements."
        />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <article className="flex min-w-0 flex-col justify-between border border-[#302044] bg-[#151522] p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <ShieldCheck className="h-4 w-4 text-[#8B2CFF]" aria-hidden="true" />
                  Current publication state
                </h3>
                <span className="border border-[#302044] px-2 py-1 font-mono text-[10px] text-[#C7CBD6]">
                  OCS
                </span>
              </div>
              <p className="mt-6 font-mono text-3xl font-semibold tracking-wide text-[#C7CBD6] sm:text-4xl">
                UNRATED
              </p>
              <p className="mt-2 text-sm leading-6 text-[#C7CBD6]">
                No official project assessments have been published. No numeric score is presented
                in the absence of approved assessment data.
              </p>
            </div>
            <p className="mt-5 border-t border-[#302044] pt-4 text-xs leading-5 text-[#C7CBD6]">
              Insufficient or missing evidence remains UNRATED; it is never converted to zero.
            </p>
          </article>

          <article className="border border-[#302044] bg-[#151522] p-5 sm:p-6">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Scale className="h-4 w-4 text-[#8B2CFF]" aria-hidden="true" />
              Assessment weights and formula
            </h3>
            <div className="mt-5 space-y-5">
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium">Professional Assessment</span>
                  <span className="font-mono font-semibold text-[#B45CFF]">75%</span>
                </div>
                <div
                  role="meter"
                  aria-label="Professional Assessment weight"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={75}
                  className="h-2 overflow-hidden bg-[#080810]"
                >
                  <div className="h-full w-3/4 bg-[#8B2CFF]" />
                </div>
              </div>
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium">Community Assessment</span>
                  <span className="font-mono font-semibold text-[#16C784]">25%</span>
                </div>
                <div
                  role="meter"
                  aria-label="Community Assessment weight"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={25}
                  className="h-2 overflow-hidden bg-[#080810]"
                >
                  <div className="h-full w-1/4 bg-[#16C784]" />
                </div>
              </div>
            </div>
            <div className="mt-5 border-t border-[#302044] pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C7CBD6]">
                Weighted calculation
              </p>
              <p className="mt-2 break-words font-mono text-sm leading-6 text-white sm:text-base">
                OCS = (Professional × 0.75) + (Community × 0.25)
              </p>
              <p className="mt-2 text-xs leading-5 text-[#C7CBD6]">
                Each component is assessed on a 0–100 scale. The displayed weights are contributions
                to OCS, not standalone verification.
              </p>
            </div>
          </article>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            {
              name: "PUBLISHED",
              description:
                "Both components meet publication requirements, evidence is sufficient, and an authorized ORACLE reviewer has approved the professional assessment.",
              color: "text-[#16C784]",
            },
            {
              name: "UNRATED",
              description:
                "A component is missing, incomplete, unapproved or lacks sufficient evidence. No partial score or zero is substituted.",
              color: "text-[#C7CBD6]",
            },
            {
              name: "INVALID",
              description:
                "Input or score data fail validation. No official score is produced from invalid data.",
              color: "text-[#EA3943]",
            },
          ].map((state) => (
            <article key={state.name} className="border border-[#302044] bg-[#151522] p-4 sm:p-5">
              <h3 className={`font-mono text-xs font-semibold ${state.color}`}>{state.name}</h3>
              <p className="mt-2 text-xs leading-5 text-[#C7CBD6]">{state.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="professional-heading" className="space-y-4">
        <SectionHeading
          id="professional-heading"
          eyebrow="75% of OCS"
          title="Professional Assessment"
          description="Authorized ORACLE team members and independent experts collaborate on one assessment across five weighted categories. Their contributions do not create separate professional scores."
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {professionalCategories.map((category, index) => (
            <article
              key={category.name}
              className="min-w-0 border border-[#302044] bg-[#151522] p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center border border-[#302044] bg-[#080810] font-mono text-[10px] text-[#B45CFF]">
                    0{index + 1}
                  </span>
                  <h3 className="pt-1 text-sm font-semibold leading-5">{category.name}</h3>
                </div>
                <span className="shrink-0 font-mono text-sm font-semibold text-[#B45CFF]">
                  {category.weight}%
                </span>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#C7CBD6]">{category.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="community-heading" className="grid gap-4 lg:grid-cols-2">
        <article className="border border-[#302044] bg-[#151522] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#16C784]" aria-hidden="true" />
            <h2 id="community-heading" className="text-base font-semibold">
              Community Assessment
            </h2>
            <span className="ml-auto font-mono text-sm font-semibold text-[#16C784]">25%</span>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#C7CBD6]">
            Community members may contribute ratings, feedback and project reports. Community
            opinions are not represented as independently verified professional findings.
          </p>
          <ul className="mt-4 space-y-2 text-xs leading-5 text-[#C7CBD6]">
            <li className="flex gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16C784]" aria-hidden="true" />
              Ratings and reports are subject to moderation.
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16C784]" aria-hidden="true" />
              Duplicate, spam and manipulation safeguards are part of the stated methodology.
            </li>
            <li className="flex gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45CFF]" aria-hidden="true" />A
              minimum valid-rating threshold is awaiting formal policy approval; no numerical
              threshold is asserted here.
            </li>
          </ul>
        </article>
        <aside className="border border-[#302044] bg-[#151522] p-5 sm:p-6">
          <h3 className="text-sm font-semibold">What community input means</h3>
          <p className="mt-3 text-sm leading-6 text-[#C7CBD6]">
            Community participation contributes only to its defined portion of OCS. The score is not
            publishable until required data and evidence are sufficient and the professional
            component is approved.
          </p>
          <p className="mt-3 text-xs leading-5 text-[#C7CBD6]">
            The methodology specifies safeguards and transparent rating aggregation, but a formal
            minimum rating threshold has not yet been approved for publication.
          </p>
        </aside>
      </section>

      <section aria-labelledby="evidence-heading" className="space-y-4">
        <SectionHeading
          id="evidence-heading"
          eyebrow="Evidence standards"
          title="Traceable sources. Proportionate conclusions."
          description="Evidence must have a traceable origin and a clear connection to the assessment it supports. Quality levels describe source reliability, not numerical score points."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          {evidenceLevels.map((item) => (
            <article
              key={item.level}
              className="min-w-0 border border-[#302044] bg-[#151522] p-4 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center border border-[#302044] bg-[#080810] font-mono text-sm font-semibold text-[#B45CFF]">
                  {item.level}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold leading-5">{item.title}</h3>
                  <p className="mt-2 text-xs leading-5 text-[#C7CBD6]">{item.examples}</p>
                  <p className="mt-2 border-l-2 border-[#302044] pl-3 text-xs leading-5 text-[#C7CBD6]">
                    {item.note}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <article className="border border-[#302044] bg-[#151522] p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-[#8B2CFF]" aria-hidden="true" />
              <h3 className="text-sm font-semibold">Evidence review state</h3>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {reviewStates.map((state) => (
                <div key={state.name} className="border border-[#302044] bg-[#080810] p-3">
                  <p className={`text-xs font-semibold ${state.color}`}>{state.name}</p>
                  <p className="mt-1.5 text-xs leading-5 text-[#C7CBD6]">{state.description}</p>
                </div>
              ))}
            </div>
          </article>
          <article className="border border-[#302044] bg-[#151522] p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <FileSearch className="h-4 w-4 text-[#8B2CFF]" aria-hidden="true" />
              <h3 className="text-sm font-semibold">Evidence verification state</h3>
            </div>
            <div className="mt-4 space-y-3">
              {verificationStates.map((state) => (
                <div
                  key={state.name}
                  className="flex flex-col gap-1 border-b border-[#302044] pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                >
                  <p className="shrink-0 text-xs font-semibold text-white">{state.name}</p>
                  <p className="text-xs leading-5 text-[#C7CBD6] sm:max-w-sm sm:text-right">
                    {state.description}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-4 border-t border-[#302044] pt-4 text-xs leading-5 text-[#C7CBD6]">
              Review status and source verification are distinct. Important claims should be
              independently corroborated where reasonably possible; repeated copies of one source
              are not independent corroboration.
            </p>
          </article>
        </div>
      </section>

      <section aria-labelledby="verification-heading" className="space-y-4">
        <SectionHeading
          id="verification-heading"
          eyebrow="Separate from OCS"
          title="Verification statuses"
          description="A status describes a review outcome, not a numerical credibility score. Each verification should identify what was checked, its scope and the date of review."
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {projectStatuses.map((status) => (
            <article key={status.name} className="border border-[#302044] bg-[#151522] p-4 sm:p-5">
              <h3 className={`text-sm font-semibold ${status.color}`}>{status.name}</h3>
              <p className="mt-2 text-xs leading-5 text-[#C7CBD6]">{status.description}</p>
            </article>
          ))}
        </div>
        <p className="flex items-start gap-2 text-xs leading-5 text-[#C7CBD6]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EA3943]" aria-hidden="true" />A
          Flagged status indicates a concern requiring attention; it is not proof of fraud.
        </p>
      </section>

      <section aria-labelledby="accountability-heading" className="space-y-4">
        <SectionHeading
          id="accountability-heading"
          eyebrow="Accountability"
          title="A review process with a traceable outcome"
          description="Developers can respond to material findings, submit additional evidence, challenge factual errors and request reassessment. Corrections and score changes should retain their history."
        />
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {accountabilityStages.map((stage, index) => (
            <li
              key={stage.title}
              className="flex min-w-0 gap-3 border border-[#302044] bg-[#151522] p-4 sm:p-5"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center border border-[#302044] bg-[#080810] font-mono text-[10px] text-[#B45CFF]">
                0{index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold leading-5">{stage.title}</h3>
                <p className="mt-2 text-xs leading-5 text-[#C7CBD6]">{stage.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="independence-heading" className="grid gap-4 lg:grid-cols-2">
        <article className="border border-[#302044] bg-[#151522] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-[#B45CFF]" aria-hidden="true" />
            <h2 id="independence-heading" className="text-sm font-semibold">
              Independence is non-negotiable
            </h2>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#C7CBD6]">
            Projects cannot purchase favourable scores, verification or preferential treatment.
            Payment, sponsorship, token ownership, personal relationships or commercial partnerships
            must not influence assessment outcomes.
          </p>
        </article>
        <article className="border border-[#302044] bg-[#151522] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-[#B45CFF]" aria-hidden="true" />
            <h2 className="text-sm font-semibold">Limitations</h2>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#C7CBD6]">
            ORACLE assessments are research opinions based on available evidence, within a stated
            scope and at a point in time. Verification and scores do not guarantee safety,
            legitimacy, financial performance or investment returns.
          </p>
        </article>
      </section>

      <section
        aria-labelledby="empty-state-heading"
        className="border border-dashed border-[#8B2CFF]/50 bg-[#151522] p-6 text-center sm:p-10"
      >
        <div className="mx-auto grid h-12 w-12 place-items-center border border-[#302044] bg-[#080810] text-[#B45CFF]">
          <History className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mt-4 font-mono text-xs font-semibold tracking-[0.14em] text-[#B45CFF]">
          UNRATED
        </p>
        <h2 id="empty-state-heading" className="mt-2 text-lg font-semibold">
          No published assessments
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#C7CBD6]">
          No real, approved ORACLE project assessments are currently published. No projects, scores,
          reviewer identities or approvals are represented here. Official professional scores
          require sufficient evidence and approval by an authorized ORACLE reviewer.
        </p>
        <div className="mt-5 inline-flex max-w-full items-start gap-2 text-left text-xs leading-5 text-[#C7CBD6]">
          <UsersRound className="mt-0.5 h-4 w-4 shrink-0 text-[#B45CFF]" aria-hidden="true" />
          <span>
            Community contributions cannot independently approve or publish official OCS results.
          </span>
        </div>
      </section>
    </div>
  );
}
