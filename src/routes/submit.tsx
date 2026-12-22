import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Send, FileCheck2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CHAINS } from "@/lib/chains";
import { pageHead } from "@/lib/metadata";
import { submissionSchema } from "@/lib/submission";
import { submitProject } from "@/lib/submit-project.functions";
import { PageHeader, inputCls } from "@/components/oracle/ui";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": () => void;
          theme?: "light" | "dark" | "auto";
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export const Route = createFileRoute("/submit")({
  head: () =>
    pageHead(
      "Submit Project",
      "Submit your project for free manual ORACLE review. Submissions never receive automatic verification.",
    ),
  component: Submit,
});

const FIELDS = [
  {
    name: "projectName",
    label: "Project name",
    placeholder: "Your project name",
    max: 100,
  },
  {
    name: "tokenName",
    label: "Token name",
    placeholder: "Full token name",
    max: 100,
  },
  {
    name: "symbol",
    label: "Token symbol",
    placeholder: "e.g. TOKEN",
    max: 20,
  },
  {
    name: "contract",
    label: "Contract address",
    placeholder: "The token's contract address",
    max: 128,
  },
  {
    name: "website",
    label: "Official website",
    placeholder: "https://",
    max: 500,
  },
  {
    name: "telegram",
    label: "Telegram",
    placeholder: "https://t.me/yourproject",
    max: 500,
    optional: true,
  },
  {
    name: "x",
    label: "X account",
    placeholder: "https://x.com/yourproject",
    max: 500,
    optional: true,
  },
  {
    name: "email",
    label: "Team contact email",
    placeholder: "team@yourproject.com",
    max: 255,
    type: "email",
  },
];

function Submit() {
  const submitProjectFn = useServerFn(submitProject);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileError, setTurnstileError] = useState("");

  const turnstileContainer = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  useEffect(() => {
    const container = turnstileContainer.current;

    if (!container) return;

    if (!siteKey) {
      setTurnstileError(
        "Security verification is not configured. Please try again later.",
      );
      return;
    }

    let active = true;

    const renderWidget = () => {
      if (!active || !window.turnstile || !container) return;
      if (widgetId.current) return;

      try {
        widgetId.current = window.turnstile.render(container, {
          sitekey: siteKey,
          theme: "dark",

          callback: (token) => {
            setTurnstileToken(token);
            setTurnstileError("");
          },

          "expired-callback": () => {
            setTurnstileToken("");
            setTurnstileError(
              "Verification expired. Please verify again.",
            );
          },

          "error-callback": () => {
            setTurnstileToken("");
            setTurnstileError(
              "Verification could not load. Please refresh and try again.",
            );
          },
        });
      } catch {
        setTurnstileError(
          "Security verification could not be loaded.",
        );
      }
    };

    let script = document.getElementById(
      "cloudflare-turnstile-script",
    ) as HTMLScriptElement | null;

    const handleLoad = () => renderWidget();

    const handleError = () => {
      if (active) {
        setTurnstileError(
          "Security verification could not be loaded. Check your connection.",
        );
      }
    };

    if (!script) {
      script = document.createElement("script");
      script.id = "cloudflare-turnstile-script";
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    if (window.turnstile) {
      renderWidget();
    } else {
      script.addEventListener("load", handleLoad);
      script.addEventListener("error", handleError);
    }

    return () => {
      active = false;

      script?.removeEventListener("load", handleLoad);
      script?.removeEventListener("error", handleError);

      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, [siteKey]);

  const resetTurnstile = () => {
    setTurnstileToken("");

    if (widgetId.current && window.turnstile) {
      window.turnstile.reset(widgetId.current);
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    const input = {
      ...Object.fromEntries(form),
      consent: form.get("consent") === "on",
    };

    const parsed = submissionSchema.safeParse(input);

    if (!parsed.success) {
      const next: Record<string, string> = {};

      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!next[key]) next[key] = issue.message;
      }

      setErrors(next);
      setReference("");
      setSubmitError("");
      return;
    }

    if (!turnstileToken) {
      setSubmitError(
        "Please complete the security verification before submitting.",
      );
      return;
    }

    setErrors({});
    setReference("");
    setSubmitError("");
    setSubmitting(true);

    try {
      const result = await submitProjectFn({
        data: {
          ...parsed.data,
          turnstileToken,
        },
      });

      if (!result.success || !result.reference) {
        throw new Error("Submission could not be completed.");
      }

      setReference(result.reference);
      formElement.reset();
      resetTurnstile();
    } catch (error) {
      console.error("Project submission failed:", error);

      setSubmitError(
        "We couldn't submit your project. Please try again later.",
      );

      resetTurnstile();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Submit Project"
        description="Submit your project for independent ORACLE review."
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          <div className="mb-5 rounded-lg border border-warning/30 bg-warning/5 px-4 py-3.5 text-sm leading-6 text-muted-foreground">
            <strong className="text-warning">
              Manual review process.
            </strong>{" "}
            Submissions are received for ORACLE review. Submission does
            not guarantee approval or verification.
          </div>

          {reference && (
            <div
              role="status"
              className="mb-5 flex gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm"
            >
              <FileCheck2 className="h-5 w-5 shrink-0 text-primary-hover" />
              <div>
                <p className="font-semibold">
                  Project submitted successfully.
                </p>
                <p className="mt-1 leading-6 text-muted-foreground">
                  Your submission has been received and is awaiting
                  manual review.
                </p>
                <p className="mt-3 font-semibold">
                  Submission reference:
                </p>
                <code className="mt-1 block break-all rounded bg-background p-2">
                  {reference}
                </code>
                <p className="mt-2 text-xs text-muted-foreground">
                  Keep this reference for future enquiries.
                </p>
              </div>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-down/30 bg-down/5 p-4 text-sm text-down"
            >
              {submitError}
            </div>
          )}

          <form
            onSubmit={onSubmit}
            noValidate
            className="rounded-lg border border-border bg-card p-4 sm:p-6"
          >
            <div className="grid min-w-0 gap-5 sm:grid-cols-2">
              {FIELDS.slice(0, 3).map((f) => (
                <Field key={f.name} {...f} error={errors[f.name]} />
              ))}

              <div className="min-w-0">
                <label
                  htmlFor="sub-chain"
                  className="mb-2 block text-xs font-semibold"
                >
                  Blockchain{" "}
                  <span className="text-primary-hover">*</span>
                </label>

                <select
                  id="sub-chain"
                  name="chain"
                  required
                  aria-invalid={Boolean(errors.chain)}
                  aria-describedby={
                    errors.chain ? "error-chain" : undefined
                  }
                  className={inputCls}
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select blockchain
                  </option>

                  {CHAINS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <FieldError name="chain" error={errors.chain} />
              </div>

              {FIELDS.slice(3).map((f) => (
                <Field key={f.name} {...f} error={errors[f.name]} />
              ))}
            </div>

            <div className="mt-5">
              <label
                htmlFor="sub-description"
                className="mb-2 block text-xs font-semibold"
              >
                Project description{" "}
                <span className="text-primary-hover">*</span>
              </label>

              <textarea
                id="sub-description"
                name="description"
                required
                minLength={40}
                maxLength={2000}
                rows={6}
                placeholder="Describe the project's purpose, utility, team and public resources."
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description
                    ? "error-description"
                    : undefined
                }
                className={
                  inputCls + " h-auto resize-y py-3 leading-6"
                }
              />

              <p className="mt-1.5 text-xs text-muted-foreground">
                40–2,000 characters
              </p>

              <FieldError
                name="description"
                error={errors.description}
              />
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <label className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                <input
                  name="consent"
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 accent-primary"
                />
                <span>
                  I confirm the information is accurate and understand
                  that submission is free, subject to manual review,
                  and does not grant verification.
                </span>
              </label>

              <FieldError name="consent" error={errors.consent} />
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <h3 className="mb-3 text-sm font-semibold">
                Security verification
              </h3>

              <div
                ref={turnstileContainer}
                className="min-h-[65px]"
              />

              {turnstileError && (
                <p role="alert" className="mt-2 text-xs text-down">
                  {turnstileError}
                </p>
              )}

              <p className="mt-2 text-xs text-muted-foreground">
                Complete this verification to protect ORACLE against
                automated submissions.
              </p>
            </div>

            <Button
              type="submit"
              disabled={submitting || !turnstileToken}
              className="mt-6 max-sm:w-full"
            >
              <Send />
              {submitting ? "Submitting..." : "Submit Project"}
            </Button>
          </form>
        </div>

        <aside className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <div className="mb-5 grid h-11 w-11 place-items-center rounded-lg border border-primary/25 bg-primary/10">
            <ShieldCheck className="h-5 w-5 text-primary-hover" />
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold">
              Before you submit
            </h2>

            <ul className="space-y-3 text-sm leading-6 text-muted-foreground">
              <li>
                Use the correct contract address and blockchain.
              </li>
              <li>
                Include official links, not third-party promotional
                pages.
              </li>
              <li>Provide a contact email the team can reach.</li>
              <li>
                Do not include private keys or secret credentials.
              </li>
            </ul>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <h3 className="mb-2 text-sm font-semibold">
              What happens next?
            </h3>

            <p className="text-sm leading-6 text-muted-foreground">
              Your project enters the manual review queue after
              successful submission. Only authorized ORACLE reviewers
              can approve a listing. Verification is not an investment
              guarantee.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  name,
  label,
  placeholder,
  max,
  optional = false,
  type = "text",
  error,
}: {
  name: string;
  label: string;
  placeholder: string;
  max: number;
  optional?: boolean;
  type?: string;
  error: string | undefined;
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={`sub-${name}`}
        className="mb-2 block text-xs font-semibold"
      >
        {label}{" "}
        {!optional ? (
          <span className="text-primary-hover">*</span>
        ) : (
          <span className="font-normal text-muted-foreground">
            (optional)
          </span>
        )}
      </label>

      <input
        id={`sub-${name}`}
        name={name}
        type={type}
        placeholder={placeholder}
        maxLength={max}
        required={!optional}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `error-${name}` : undefined}
        className={inputCls}
      />

      <FieldError name={name} error={error} />
    </div>
  );
}

function FieldError({
  name,
  error,
}: {
  name: string;
  error: string | undefined;
}) {
  return error ? (
    <p id={`error-${name}`} className="mt-1.5 text-xs text-down">
      {error}
    </p>
  ) : null;
}
