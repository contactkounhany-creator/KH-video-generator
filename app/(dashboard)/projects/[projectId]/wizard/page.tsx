import { notFound, redirect } from "next/navigation";
import { Wizard } from "@/components/wizard";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ProjectWizardPage({ params }: { params: { projectId: string } }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const project = await prisma.project.findFirst({
    where: { id: params.projectId, userId: session.user.id },
    include: {
      scenes: { orderBy: { position: "asc" } },
      images: { orderBy: { position: "asc" } },
      videos: { orderBy: { position: "asc" } }
    }
  });
  if (!project) notFound();

  return (
    <main className="mx-auto max-w-4xl p-4 md:p-8">
      <h1 className="mb-4 text-2xl font-bold">{project.name}</h1>
      <Wizard projectId={project.id} initialData={project} />
    </main>
  );
}
