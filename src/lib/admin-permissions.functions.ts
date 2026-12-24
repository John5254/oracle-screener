
import { createServerFn } from "@tanstack/react-start";
import type { AdminPermission } from "./admin-authorization";

const ALLOWED_PERMISSIONS: AdminPermission[] = [
  "view_dashboard",
  "review_projects",
  "publish_projects",
  "review_professional_assessments",
  "moderate_evidence",
  "manage_admins",
];

export const checkAdminPermission = createServerFn({
  method: "POST",
})
  .validator((data: unknown) => {
    if (
      typeof data !== "object" ||
      data === null ||
      !("idToken" in data) ||
      typeof data.idToken !== "string" ||
      data.idToken.length === 0 ||
      data.idToken.length > 10_000 ||
      !("permission" in data) ||
      typeof data.permission !== "string" ||
      !ALLOWED_PERMISSIONS.includes(
        data.permission as AdminPermission,
      )
    ) {
      throw new Error("Invalid permission request.");
    }

    return {
      idToken: data.idToken,
      permission: data.permission as AdminPermission,
    };
  })
  .handler(async ({ data }) => {
    const { authorizeOracleAdmin } = await import(
      "./admin-authorization"
    );

    const administrator = await authorizeOracleAdmin(
      data.idToken,
      data.permission,
    );

    return {
      authorized: true as const,
      role: administrator.role,
      permission: data.permission,
    };
  });
