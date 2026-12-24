
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { verifyAdminIdentity } from "../lib/admin-auth.functions";

type AdminRole =
  | "super_admin"
  | "admin"
  | "professional_reviewer"
  | "evidence_moderator";

export const Route = createFileRoute("/admin")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [email, setEmail] = useState("");

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (active) {
          await navigate({ to: "/admin/login", replace: true });
        }
        return;
      }

      try {
        const idToken = await user.getIdToken(true);

        const result = await verifyAdminIdentity({
          data: { idToken },
        });

        if (!active) return;

        setRole(result.role as AdminRole);
        setEmail(result.email ?? user.email ?? "");
        setLoading(false);
      } catch (error) {
        console.error("Admin dashboard authorization failed:", error);

        await signOut(auth);

        if (active) {
          await navigate({ to: "/admin/login", replace: true });
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [navigate]);

  async function handleLogout() {
    await signOut(auth);
    await navigate({ to: "/admin/login", replace: true });
  }

  if (loading || !role) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080810]">
        <p className="text-sm text-[#C7CBD6]">
          Verifying administrator access...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080810] text-white">
      <header className="border-b border-[#302044] bg-[#151522]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/oracle.webp"
              alt="ORACLE"
              className="h-10 w-10 object-contain"
            />
            <div>
              <h1 className="text-lg font-bold">ORACLE</h1>
              <p className="text-xs text-[#8E91A3]">
                Administration
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-[#302044] px-4 py-2 text-sm text-[#C7CBD6] transition hover:bg-[#302044]"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <p className="text-sm text-[#B45CFF]">
            Secure administration
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Admin Dashboard
          </h2>

          <p className="mt-2 text-sm text-[#8E91A3]">
            Manage ORACLE project intelligence and review operations.
          </p>
        </div>

        <section className="mb-8 rounded-xl border border-[#302044] bg-[#151522] p-5">
          <p className="text-xs uppercase tracking-wider text-[#8E91A3]">
            Signed in account
          </p>

          <p className="mt-2 font-medium">{email}</p>

          <p className="mt-2 text-sm text-[#B45CFF]">
            Role: {role.replaceAll("_", " ")}
          </p>
        </section>

        <section>
          <h3 className="mb-4 text-lg font-semibold">
            Administration modules
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-[#302044] bg-[#151522] p-5">
              <h4 className="font-semibold">Project Management</h4>
              <p className="mt-2 text-sm text-[#8E91A3]">
                Review project submissions and manage publication decisions.
              </p>
              <p className="mt-4 text-xs text-[#B45CFF]">
                Not connected yet
              </p>
            </div>

            <div className="rounded-xl border border-[#302044] bg-[#151522] p-5">
              <h4 className="font-semibold">Evidence Review</h4>
              <p className="mt-2 text-sm text-[#8E91A3]">
                Examine submitted evidence and reviewer assessments.
              </p>
              <p className="mt-4 text-xs text-[#B45CFF]">
                Not connected yet
              </p>
            </div>

            <div className="rounded-xl border border-[#302044] bg-[#151522] p-5">
              <h4 className="font-semibold">Reviewer Management</h4>
              <p className="mt-2 text-sm text-[#8E91A3]">
                Manage authorized ORACLE reviewers and their responsibilities.
              </p>
              <p className="mt-4 text-xs text-[#B45CFF]">
                Not connected yet
              </p>
            </div>
          </div>
        </section>

        <p className="mt-10 text-xs text-[#77798A]">
          ORACLE SCREENER · Internal administration interface
        </p>
      </div>
    </main>
  );
}
