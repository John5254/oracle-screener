
import { createFileRoute } from "@tanstack/react-router";
import { timingSafeEqual } from "node:crypto";

const EXPECTED_ORIGIN = "https://oracle-screener-zeta.vercel.app";

export const Route = createFileRoute("/api/admin-bootstrap")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          // Accept requests only from the production website.
          if (request.headers.get("origin") !== EXPECTED_ORIGIN) {
            return Response.json(
              { message: "Request not allowed." },
              { status: 403 },
            );
          }

          if (!request.headers.get("content-type")?.includes("application/json")) {
            return Response.json(
              { message: "Invalid request format." },
              { status: 415 },
            );
          }

          const body: unknown = await request.json();

          if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body)
          ) {
            return Response.json(
              { message: "Invalid request." },
              { status: 400 },
            );
          }

          const secret = (body as Record<string, unknown>).secret;

          if (
            typeof secret !== "string" ||
            secret.length < 32 ||
            secret.length > 256
          ) {
            return Response.json(
              { message: "Invalid bootstrap credentials." },
              { status: 401 },
            );
          }

          const expectedSecret =
            process.env.ORACLE_ADMIN_BOOTSTRAP_SECRET;

          const adminUid =
            process.env.ORACLE_ADMIN_BOOTSTRAP_UID;

          if (!expectedSecret || !adminUid) {
            return Response.json(
              { message: "Bootstrap is not configured." },
              { status: 503 },
            );
          }

          const supplied = Buffer.from(secret);
          const expected = Buffer.from(expectedSecret);

          if (
            supplied.length !== expected.length ||
            !timingSafeEqual(supplied, expected)
          ) {
            return Response.json(
              { message: "Invalid bootstrap credentials." },
              { status: 401 },
            );
          }

          const { getAdminAuth, getAdminDb } =
            await import("../lib/firebase-admin");

          const { Timestamp } =
            await import("firebase-admin/firestore");

          const auth = getAdminAuth();
          const db = getAdminDb();

          const user = await auth.getUser(adminUid);

          if (user.disabled) {
            return Response.json(
              { message: "Administrator account is disabled." },
              { status: 403 },
            );
          }

          // Assign the claim before creating the completion lock.
          // This allows a safe retry if the server stops unexpectedly.
          await auth.setCustomUserClaims(adminUid, {
            ...user.customClaims,
            admin: true,
            oracleRole: "admin",
          });

          const lockRef = db
            .collection("_oracle_system")
            .doc("admin_bootstrap_v1");

          await db.runTransaction(async (transaction) => {
            const lock = await transaction.get(lockRef);

            if (lock.exists) {
              if (lock.data()?.adminUid !== adminUid) {
                throw new Error("Bootstrap already completed.");
              }
              return;
            }

            transaction.create(lockRef, {
              completed: true,
              adminUid,
              createdAt: Timestamp.now(),
            });
          });

          return Response.json({
            success: true,
            message: "The first ORACLE administrator has been configured.",
          });
        } catch (error) {
          console.error(
            "ORACLE admin bootstrap failed:",
            error instanceof Error ? error.message : "Unknown error",
          );

          return Response.json(
            { message: "Administrator setup failed. Please try again." },
            { status: 500 },
          );
        }
      },
    },
  },
});
