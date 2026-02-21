import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NewProjectButton } from "@/components/new-project-button";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const projects = await prisma.project.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" }
  });

  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Projets</h1>
        <NewProjectButton />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <Link href={`/projects/${project.id}`} key={project.id} className="rounded-xl bg-white p-4 shadow hover:shadow-md">
            <h2 className="font-semibold">{project.name}</h2>
            <p className="text-sm text-slate-500">{new Date(project.createdAt).toLocaleDateString("fr-FR")}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
