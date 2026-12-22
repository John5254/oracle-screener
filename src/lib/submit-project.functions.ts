
import { createServerFn } from "@tanstack/react-start";
import { submissionSchema } from "./submission";

export const submitProject = createServerFn({ method: "POST" })
  .validator((input: unknown) => submissionSchema.parse(input))
  .handler(async ({ data }) => {
    const { getAdminDb } = await import("./firebase-admin");

    const db = getAdminDb();
    const submissionRef = db.collection("project_submissions").doc();

    const { consent: _consent, ...projectData } = data;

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
