import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vastClients } from "@/lib/vast-clients";

export async function POST(request: Request, { params }: { params: { projectId: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { regeneratePosition } = await request.json().catch(() => ({}));
  const project = await prisma.project.findFirst({
    where: { id: params.projectId, userId: session.user.id },
    include: { images: { orderBy: { position: "asc" } } }
  });
  if (!project) return NextResponse.json({ error: "No project" }, { status: 404 });

  const positions = regeneratePosition === undefined ? project.images.map((i) => i.position) : [regeneratePosition];

  for (const position of positions) {
    const image = project.images.find((img) => img.position === position);
    if (!image) continue;
    const video = await vastClients.imageToVideo(image.url);

    const existing = await prisma.generatedVideo.findFirst({ where: { projectId: project.id, position } });
    if (existing) {
      await prisma.generatedVideo.update({ where: { id: existing.id }, data: { url: video.videoUrl, imageId: image.id } });
    } else {
      await prisma.generatedVideo.create({ data: { projectId: project.id, position, imageId: image.id, url: video.videoUrl } });
    }
  }

  const videos = await prisma.generatedVideo.findMany({ where: { projectId: project.id }, orderBy: { position: "asc" } });
  return NextResponse.json({ videos });
}
