import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Download, FileCheck2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CHAINS } from "@/lib/chains";
import { pageHead } from "@/lib/metadata";
import { submissionSchema, pendingSubmission } from "@/lib/submission";
import { PageHeader, inputCls } from "@/components/oracle/ui";
export const Route = createFileRoute("/submit")({
  head: () => pageHead("Submit Project", "Prepare a free project submission for manual ONS review. Submissions never receive automatic verification."),
  component: Submit,
});
const FIELDS = [
  { name: "projectName", label: "Project name", placeholder: "Your project name", max: 100 },
  { name: "tokenName", label: "Token name", placeholder: "Full token name", max: 100 },
  { name: "symbol", label: "Token symbol", placeholder: "e.g. TOKEN", max: 20 },
  { name: "contract", label: "Contract address", placeholder: "The token's contract address", max: 128 },
  { name: "website", label: "Official website", placeholder: "https://", max: 500 },
  { name: "telegram", label: "Telegram", placeholder: "https://t.me/yourproject", max: 500, optional: true },
  { name: "x", label: "X account", placeholder: "https://x.com/yourproject", max: 500, optional: true },
  { name: "email", label: "Team contact email", placeholder: "team@yourproject.com", max: 255, type: "email" },
];
function Submit() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = { ...Object.fromEntries(form), consent: form.get("consent") === "on" };
    const parsed = submissionSchema.safeParse(input);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) { const key = String(issue.path[0]); if (!next[key]) next[key] = issue.message; }
      setErrors(next); setReady(false); return;
    }
    setErrors({});
    const data = pendingSubmission(parsed.data);
    // Until a real moderation backend is connected, export rather than pretending to submit.
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "oracle-project-submission.json"; a.click();
    URL.revokeObjectURL(url); setReady(true);
  };
  return <div className="mx-auto max-w-5xl">
    <PageHeader title="Submit Project" subtitle="Free submissions. Careful review. No automatic approval." />
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div>
        <div className="mb-5 border-l-2 border-warning bg-warning/5 px-4 py-3 text-sm leading-6 text-muted-foreground"><strong className="text-warning">Submission intake is not connected yet.</strong> You can validate your details and download a submission file. Nothing is sent to ONS or stored by this page.</div>
        {ready && <div role="status" className="mb-5 flex gap-2 border-l-2 border-primary bg-primary/5 p-4 text-sm"><FileCheck2 className="h-5 w-5 shrink-0 text-primary" /><div><p className="font-medium">Submission file prepared.</p><p className="mt-1 text-muted-foreground">Your download contains an Under Review draft. It has not been submitted or approved.</p></div></div>}
        <form onSubmit={onSubmit} noValidate className="space-y-5" onChange={() => setReady(false)}>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.slice(0, 3).map((f) => <Field key={f.name} {...f} error={errors[f.name]} />)}
            <div><label htmlFor="sub-chain" className="mb-1.5 block text-sm">Blockchain <span className="text-primary">*</span></label><select id="sub-chain" name="chain" required aria-invalid={Boolean(errors["chain"])} aria-describedby={errors["chain"] ? "error-chain" : undefined} className={inputCls} defaultValue=""><option value="" disabled>Select blockchain</option>{CHAINS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><FieldError name="chain" error={errors["chain"]} /></div>
            {FIELDS.slice(3).map((f) => <Field key={f.name} {...f} error={errors[f.name]} />)}
          </div>
          <div><label htmlFor="sub-description" className="mb-1.5 block text-sm">Project description <span className="text-primary">*</span></label><textarea id="sub-description" name="description" required minLength={40} maxLength={2000} rows={5} placeholder="Describe the project's purpose, utility, team and public resources." aria-invalid={Boolean(errors["description"])} aria-describedby={errors["description"] ? "error-description" : undefined} className={inputCls + " h-auto resize-y py-3"} /><p className="mt-1 text-xs text-muted-foreground">40–2,000 characters</p><FieldError name="description" error={errors["description"]} /></div>
          <div className="border-t border-border pt-4"><label className="flex items-start gap-2 text-sm leading-6 text-muted-foreground"><input name="consent" type="checkbox" className="mt-1 h-4 w-4 accent-primary" /><span>I confirm the information is accurate and understand that submission is free, subject to manual review, and does not grant verification.</span></label><FieldError name="consent" error={errors["consent"]} /></div>
          <Button type="submit"><Download /> Validate & download submission</Button>
        </form>
      </div>
      <aside className="space-y-6 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0"><ShieldCheck className="h-7 w-7 text-primary" /><div><h2 className="mb-2 text-sm font-semibold">Before you submit</h2><ul className="space-y-3 text-sm leading-6 text-muted-foreground"><li>Use the correct contract address and blockchain.</li><li>Include official links, not third-party promotional pages.</li><li>Provide a contact email the team can reach.</li><li>Do not include private keys or secret credentials.</li></ul></div><div className="border-t border-border pt-5"><h3 className="mb-2 text-sm font-semibold">What happens next?</h3><p className="text-sm leading-6 text-muted-foreground">Once submission intake is enabled, projects will enter Under Review. Only the ONS team can approve a listing. Verification is not an investment guarantee.</p></div></aside>
    </div>
  </div>;
}
function Field({ name, label, placeholder, max, optional = false, type = "text", error }: { name: string; label: string; placeholder: string; max: number; optional?: boolean; type?: string; error: string | undefined }) {
  return <div><label htmlFor={`sub-${name}`} className="mb-1.5 block text-sm">{label} {!optional ? <span className="text-primary">*</span> : <span className="text-xs text-muted-foreground">(optional)</span>}</label><input id={`sub-${name}`} name={name} type={type} placeholder={placeholder} maxLength={max} required={!optional} aria-invalid={Boolean(error)} aria-describedby={error ? `error-${name}` : undefined} className={inputCls} /><FieldError name={name} error={error} /></div>;
}
function FieldError({ name, error }: { name: string; error: string | undefined }) { return error ? <p id={`error-${name}`} className="mt-1 text-xs text-down">{error}</p> : null; }
