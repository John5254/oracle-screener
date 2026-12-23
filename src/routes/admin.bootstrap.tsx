
import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

export const Route = createFileRoute("/admin/bootstrap")({
  head: () => ({
    meta: [
      { title: "Admin Bootstrap | ORACLE" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminBootstrap,
});

function AdminBootstrap() {
  const [secret, setSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!secret.trim() || loading) return;

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await fetch("/api/admin-bootstrap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ secret: secret.trim() }),
      });

      const result: {
        success?: boolean;
        message?: string;
      } = await response.json();

      if (!response.ok || result.success !== true) {
        throw new Error(
          result.message || "Administrator setup failed. Please try again.",
        );
      }

      setSuccess(true);
      setMessage(
        result.message ||
          "The first ORACLE administrator has been configured.",
      );
      setSecret("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Administrator setup failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="mb-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
            ORACLE SCREENER
          </p>
          <h1 className="text-2xl font-bold">
            Administrator Setup
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            One-time setup of the first ORACLE administrator account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="bootstrap-secret"
              className="mb-2 block text-sm font-medium"
            >
              Bootstrap secret
            </label>

            <input
              id="bootstrap-secret"
              type="password"
              autoComplete="off"
              value={secret}
              onChange={(event) => setSecret(event.target.value)}
              placeholder="Enter your private bootstrap secret"
              required
              maxLength={256}
              className="w-full rounded-lg border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !secret.trim()}
            className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Configuring administrator..."
              : "Configure administrator"}
          </button>
        </form>

        {message && (
          <div
            role="status"
            className={`mt-5 rounded-lg border p-3 text-sm leading-6 ${
              success
                ? "border-positive/30 text-positive"
                : "border-destructive/30 text-destructive"
            }`}
          >
            {message}
          </div>
        )}

        <p className="mt-6 text-xs leading-5 text-muted-foreground">
          This is a temporary setup page. Never share your bootstrap secret.
        </p>
      </section>
    </main>
  );
}
