
import { createServerFn } from "@tanstack/react-start";
import { getAdminAuth, getAdminDb } from "./firebase-admin";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { Timestamp } from "firebase-admin/firestore";

export const bootstrapOracleAdmin = createServerFn({
  method: "POST",
})
  .validator((input: unknown) => {
    if (
      !input ||
      typeof input !== "object" ||
      Array.isArray(input)
    ) {
      throw new Error("Invalid bootstrap request.");
    }

    const secret = (input as Record<string, unknown>).secret;

    if (
      typeof secret !== "string" ||
      secret.length < 32 ||
      secret.length > 256
    ) {
      throw new Error("Invalid bootstrap credentials.");
    }

    return { secret };
  })
  .handler(async ({ data }) => {
    const expectedSecret =
      process.env.ORACLE_ADMIN_BOOTSTRAP_SECRET;

    const adminUid =
      process.env.ORACLE_ADMIN_BOOTSTRAP_UID;

    if (!expectedSecret || !adminUid) {
      throw new Error("Admin bootstrap is not configured.");
    }

    const supplied = Buffer.from(data.secret);
    const expected = Buffer.from(expectedSecret);

    if (
      supplied.length !== expected.length ||
      !timingSafeEqual(supplied, expected)
    ) {
      throw new Error("Invalid bootstrap credentials.");
    }

    const auth = getAdminAuth();
    const db = getAdminDb();

    const user = await auth.getUser(adminUid);

    if (user.disabled) {
      throw new Error("The administrator account is disabled.");
    }

    const lockRef = db
      .collection("_oracle_system")
      .doc("admin_bootstrap_v1");

    const requestId = randomUUID();

    await db.runTransaction(async (transaction) => {
      const lock = await transaction.get(lockRef);

      if (lock.exists) {
        throw new Error(
          "Administrator bootstrap has already been completed.",
        );
      }

      transaction.create(lockRef, {
        completed: true,
        adminUid,
        requestId,
        createdAt: Timestamp.now(),
      });
    });

    try {
      await auth.setCustomUserClaims(adminUid, {
        ...user.customClaims,
        admin: true,
        oracleRole: "admin",
      });
    } catch {
      await db.runTransaction(async (transaction) => {
        const lock = await transaction.get(lockRef);

        if (lock.data()?.requestId === requestId) {
          transaction.delete(lockRef);
        }
      });

      throw new Error(
        "Unable to assign administrator permissions.",
      );
    }

    return {
      success: true,
      message: "The first ORACLE administrator has been configured.",
    };
  });
  
