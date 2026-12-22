
import { createServerFn } from "@tanstack/react-start";
import { submissionSchema } from "./submission";

const EXPECTED_HOSTNAME = "oracle-screener-zeta.vercel.app";

export const submitProject = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new Error("Invalid submission.");
    }

    const record = input as Record<string, unknown>;
    const token =
      typeof record.turnstileToken === "string"
        ? record.turnstileToken.trim()
        : "";

    if (!token || token.length > 2048) {
      throw new Error("Complete the security verification and try again.");
    }

    const { turnstileToken: _token, ...submissionInput } = record;

    return {
      submission: submissionSchema.parse(submissionInput),
      turnstileToken: token,
    };
  })
  .handler(async ({ data }) => {
    const secret = process.env.TURNSTILE_SECRET_KEY;

    if (!secret) {
      throw new Error("Security verification is not configured.");
    }

    let verification: {
      success?: boolean;
      hostname?: string;
    };

    try {
      const response = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            secret,
            response: data.turnstileToken,
          }),
          signal: AbortSignal.timeout(8000),
        },
      );

      if (!response.ok) {
        throw new Error("Verification service unavailable.");
      }

      verification = await response.json();
    } catch {
      throw new Error(
        "Security verification failed. Please try again.",
      );
    }

    if (
      verification.success !== true ||
      verification.hostname !== EXPECTED_HOSTNAME
    ) {
      throw new Error(
        "Security verification failed. Please try again.",
      );
    }

    const { getAdminDb } = await import("./firebase-admin");

    const db = getAdminDb();
    const submissionRef = db.collection("project_submissions").doc();

    const { consent: _consent, ...projectData } = data.submission;

    await submissionRef.create({
      ...projectData,
      submissionId: submissionRef.id,
      status: "under_review",
      approvedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return {
      success: true,
      reference: submissionRef.id,
      message: "Your project submission has been received for review.",
    };
  });
