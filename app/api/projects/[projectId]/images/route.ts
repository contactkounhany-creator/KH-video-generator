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
    include: { scenes: { orderBy: { position: "asc" } } }
  });
  if (!project?.language) return NextResponse.json({ error: "No language" }, { status: 400 });

  const positions = regeneratePosition === undefined ? project.scenes.map((s) => s.position) : [regeneratePosition];

  for (const position of positions) {
    const scene = project.scenes.find((s) => s.position === position);
    if (!scene) continue;
    const style_rules = `Generate a high-res cinematic image for this 5s scene: ${scene.text}. Style: vibrant, dynamic, matching ${project.language === "AR" ? "Arabic" : "French"} cultural tones.`;
    const image = await vastClients.generateImage(scene.text, style_rules);

    await prisma.generatedImage.upsert({
      where: { id: `${project.id}-${position}` },
      update: { url: image.imageUrl },
      create: { id: `${project.id}-${position}`, projectId: project.id, position, sceneId: scene.id, url: image.imageUrl }
    }).catch(async () => {
      const existing = await prisma.generatedImage.findFirst({ where: { projectId: project.id, position } });
      if (existing) {
        await prisma.generatedImage.update({ where: { id: existing.id }, data: { url: image.imageUrl } });
      } else {
        await prisma.generatedImage.create({ data: { projectId: project.id, position, sceneId: scene.id, url: image.imageUrl } });
      }
    });
  }

  const images = await prisma.generatedImage.findMany({ where: { projectId: project.id }, orderBy: { position: "asc" } });
  return NextResponse.json({ images });
}
