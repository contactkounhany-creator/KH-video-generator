import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ProjectDetailPage({ params }: { params: { projectId: string } }) {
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
    <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">{project.name}</h1>
        <Link className="rounded bg-primary px-4 py-2 text-white" href={`/projects/${project.id}/wizard`}>
          Reprendre le wizard
        </Link>
      </div>
      <section className="space-y-2 rounded bg-white p-4 shadow">
        <h2 className="font-semibold">Script</h2>
        <p className="whitespace-pre-wrap text-sm">{project.script || "Pas de script"}</p>
        {project.script && (
          <a
            className="text-primary underline"
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(project.script)}`}
            download={`${project.name}-script.txt`}
          >
            Télécharger Script
          </a>
        )}
      </section>
      <section className="rounded bg-white p-4 shadow">
        <h2 className="font-semibold">Audio</h2>
        {project.audioUrl ? <a className="text-primary underline" href={project.audioUrl}>Télécharger Audio</a> : <p>Aucun audio</p>}
      </section>
      <section className="rounded bg-white p-4 shadow">
        <h2 className="font-semibold">Images</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {project.images.map((img) => (
            <a key={img.id} className="text-primary underline" href={img.url}>Télécharger image {img.position + 1}</a>
          ))}
        </div>
      </section>
      <section className="rounded bg-white p-4 shadow">
        <h2 className="font-semibold">Vidéos</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {project.videos.map((video) => (
            <a key={video.id} className="text-primary underline" href={video.url}>Télécharger vidéo {video.position + 1}</a>
          ))}
        </div>
      </section>
    </main>
  );
}
