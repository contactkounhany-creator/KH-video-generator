import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vastClients } from "@/lib/vast-clients";

export async function POST(_: Request, { params }: { params: { projectId: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.project.findFirst({ where: { id: params.projectId, userId: session.user.id } });
  if (!project?.script) return NextResponse.json({ error: "Script missing" }, { status: 400 });

  const result = await vastClients.splitScenes(project.script);

  await prisma.scene.deleteMany({ where: { projectId: project.id } });
  await prisma.scene.createMany({
    data: result.scenes.map((text, index) => ({ projectId: project.id, text, position: index }))
  });

  const scenes = await prisma.scene.findMany({ where: { projectId: project.id }, orderBy: { position: "asc" } });
  return NextResponse.json({ scenes });
}

export async function PUT(request: Request, { params }: { params: { projectId: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { scenes } = await request.json() as { scenes: { id?: string; text: string; position: number }[] };
  const project = await prisma.project.findFirst({ where: { id: params.projectId, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.scene.deleteMany({ where: { projectId: project.id } });
  await prisma.scene.createMany({
    data: scenes.map((scene, index) => ({ projectId: project.id, text: scene.text, position: index }))
  });

  const updated = await prisma.scene.findMany({ where: { projectId: project.id }, orderBy: { position: "asc" } });
  return NextResponse.json({ scenes: updated });
}
