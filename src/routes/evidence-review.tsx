
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ClipboardCheck,
  Clock3,
  FileSearch,
  History,
  ShieldCheck,
  Users,
} from "lucide-react";

export const Route = createFileRoute("/evidence-review")({
  head: () => ({
    meta: [
      { title: "Evidence Review | ORACLE SCREENER" },
      {
        name: "description",
        content:
          "Evidence review and accountability dashboard for ORACLE SCREENER.",
      },
    ],
  }),
  component: EvidenceReview,
});

const reviewStates = [
  {
    name: "Pending",
    description: "Evidence awaiting examination by an authorized reviewer.",
    icon: Clock3,
    color: "text-[#C7CBD6]",
  },
  {
    name: "Accepted",
    description:
      "Evidence examined and accepted for potential assessment use.",
    icon: ClipboardCheck,
    color: "text-[#16C784]",
  },
  {
    name: "Rejected",
    description: "Evidence not accepted, with a documented reason required.",
    icon: AlertCircle,
    color: "text-[#EA3943]",
  },
  {
    name: "Disputed",
    description:
      "Evidence whose accuracy, interpretation or relevance is contested.",
    icon: FileSearch,
    color: "text-[#B45CFF]",
  },
] as const;

function EvidenceReview() {
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-8 pb-10 text-white">
      <header className="border border-[#302044] bg-[#151522] p-5 sm:p-8">
        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B45CFF]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          ORACLE review operations
        </div>

        <div className="mt-5 max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Evidence Review
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#C7CBD6] sm:text-base sm:leading-7">
            Review submitted evidence, assess its relevance and reliability,
            and maintain a traceable record of every review decision.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 border border-[#302044] bg-[#080810] p-4">
          <AlertCircle
            className="h-4 w-4 shrink-0 text-[#B45CFF]"
            aria-hidden="true"
          />
          <p className="text-xs leading-5 text-[#C7CBD6]">
            Review operations are not yet connected to persistent storage.
            This dashboard does not currently receive or save submitted
            evidence.
          </p>
        </div>
      </header>

      <section aria-labelledby="overview-heading" className="space-y-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B45CFF]">
            Review overview
          </p>
          <h2 id="overview-heading" className="mt-2 text-xl font-semibold">
            Current queue
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#C7CBD6]">
            These counts will reflect actual evidence records once persistent
            storage and authorized reviewer access are implemented.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {reviewStates.map((state) => {
            const Icon = state.icon;

            return (
              <article
                key={state.name}
                className="border border-[#302044] bg-[#151522] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className={`h-5 w-5 ${state.color}`}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-2xl font-semibold text-white">
                    0
                  </span>
                </div>
                <h3 className={`mt-4 text-sm font-semibold ${state.color}`}>
                  {state.name}
                </h3>
                <p className="mt-2 text-xs leading-5 text-[#C7CBD6]">
                  {state.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="queue-heading"
        className="border border-[#302044] bg-[#151522] p-5 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="queue-heading" className="text-base font-semibold">
              Evidence review queue
            </h2>
            <p className="mt-1 text-xs text-[#C7CBD6]">
              Submitted evidence awaiting authorized examination.
            </p>
          </div>
          <span className="border border-[#302044] px-3 py-1.5 font-mono text-[10px] text-[#C7CBD6]">
            0 RECORDS
          </span>
        </div>

        <div className="mt-6 border border-dashed border-[#302044] bg-[#080810] px-5 py-10 text-center sm:py-14">
          <div className="mx-auto grid h-12 w-12 place-items-center border border-[#302044] bg-[#151522] text-[#B45CFF]">
            <FileSearch className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-semibold">
            No evidence records available
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-xs leading-6 text-[#C7CBD6]">
            Evidence submissions are not yet stored in a shared database.
            Once persistence and reviewer permissions are implemented,
            eligible submissions will appear here for review.
          </p>
          <Link
            to="/projects"
            className="mt-5 inline-flex items-center justify-center border border-[#8B2CFF] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#8B2CFF]"
          >
            Explore Project Directory
          </Link>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="border border-[#302044] bg-[#151522] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 text-[#B45CFF]"
              aria-hidden="true"
            />
            <h2 className="text-sm font-semibold">
              Review integrity
            </h2>
          </div>
          <ul className="mt-4 space-y-3 text-xs leading-5 text-[#C7CBD6]">
            <li>Every decision must have a documented reason.</li>
            <li>
              Review status and evidence verification status must remain
              separate.
            </li>
            <li>
              Only authorized reviewers may make official review decisions.
            </li>
            <li>
              Review decisions should retain their history and timestamps.
            </li>
          </ul>
        </article>

        <article className="border border-[#302044] bg-[#151522] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <History
              className="h-4 w-4 text-[#B45CFF]"
              aria-hidden="true"
            />
            <h2 className="text-sm font-semibold">
              Review accountability
            </h2>
          </div>
          <p className="mt-3 text-xs leading-6 text-[#C7CBD6]">
            A future review record must identify the reviewer, decision,
            reason, date and relevant evidence. Changes must be traceable
            rather than silently overwriting previous decisions.
          </p>
          <div className="mt-4 flex items-center gap-2 border-t border-[#302044] pt-4 text-xs text-[#C7CBD6]">
            <Users className="h-4 w-4 text-[#B45CFF]" aria-hidden="true" />
            Reviewer authorization is not yet connected.
          </div>
        </article>
      </section>
    </div>
  );
}
