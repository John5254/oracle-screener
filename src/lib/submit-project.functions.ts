
import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";
import { createHash } from "node:crypto";
import { Timestamp } from "firebase-admin/firestore";
import { submissionSchema } from "./submission";

const EXPECTED_HOSTNAME = "oracle-screener-zeta.vercel.app";
const MAX_SUBMISSIONS = 3;
const RATE_WINDOW_MS = 24 * 60 * 60 * 1000;

const EVM_CHAINS = [
  "ethereum",
  "bsc",
  "base",
  "arbitrum",
  "polygon",
  "avalanche",
  "optimism",
];

function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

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
      throw new Error(
        "Complete the security verification and try again.",
      );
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

    // Obtain the visitor IP from the server request.
    const clientIp = getRequestIP({ xForwardedFor: true });

    if (!clientIp) {
      throw new Error(
        "Unable to verify your request. Please try again.",
      );
    }

    // Hash identifiers so raw IP addresses and contract addresses
    // are not used as Firestore document IDs.
    const ipHash = hashValue(clientIp);

    const { getAdminDb } = await import("./firebase-admin");

    const db = getAdminDb();

    const { consent: _consent, ...projectData } = data.submission;

    const normalizedContract = EVM_CHAINS.includes(
      projectData.chain,
    )
      ? projectData.contract.toLowerCase()
      : projectData.contract;

    const duplicateKey = hashValue(
      `${projectData.chain}:${normalizedContract}`,
    );

    const rateRef = db
      .collection("submission_rate_limits")
      .doc(ipHash);

    const duplicateRef = db
      .collection("project_submission_keys")
      .doc(duplicateKey);

    const submissionRef = db
      .collection("project_submissions")
      .doc();

    const now = Date.now();
    const nowTimestamp = Timestamp.fromMillis(now);

    await db.runTransaction(async (transaction) => {
      // Read both protection records before writing anything.
      const rateSnapshot = await transaction.get(rateRef);
      const duplicateSnapshot = await transaction.get(duplicateRef);

      if (duplicateSnapshot.exists) {
        throw new Error(
          "This blockchain contract has already been submitted to ORACLE.",
        );
      }

      const rateData = rateSnapshot.data();

      const previousStart = rateData?.windowStartedAt;
      const previousCount =
        typeof rateData?.count === "number" ? rateData.count : 0;

      const windowStart =
        previousStart instanceof Timestamp
          ? previousStart.toMillis()
          : 0;

      const windowExpired =
        !windowStart || now - windowStart >= RATE_WINDOW_MS;

      const currentCount = windowExpired ? 0 : previousCount;
      const currentWindowStart = windowExpired ? now : windowStart;

      if (currentCount >= MAX_SUBMISSIONS) {
        throw new Error(
          "Submission limit reached. You can submit up to 3 projects within 24 hours.",
        );
      }

      // Create the project record.
      transaction.create(submissionRef, {
        ...projectData,
        submissionId: submissionRef.id,
        status: "under_review",
        approvedAt: null,
        createdAt: nowTimestamp,
        updatedAt: nowTimestamp,
      });

      // Reserve the unique chain-and-contract combination.
      transaction.create(duplicateRef, {
        submissionId: submissionRef.id,
        chain: projectData.chain,
        contract: normalizedContract,
        createdAt: nowTimestamp,
      });

      // Update the visitor's rate-limit counter.
      transaction.set(rateRef, {
        count: currentCount + 1,
        windowStartedAt: Timestamp.fromMillis(
          currentWindowStart,
        ),
        updatedAt: nowTimestamp,
      });
    });

    return {
      success: true,
      reference: submissionRef.id,
      message: "Your project submission has been received for review.",
    };
  });
  
