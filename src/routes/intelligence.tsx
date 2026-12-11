import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/intelligence")({
  component: ProjectIntelligence,
});

function ProjectIntelligence() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Project Intelligence</h1>
        <p className="text-muted-foreground">
          Independent project reviews, credibility assessments and risk intelligence.
        </p>
      </div>
    </div>
  );
}
