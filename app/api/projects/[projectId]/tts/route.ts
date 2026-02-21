import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vastClients } from "@/lib/vast-clients";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(_: Request, { params }: { params: { projectId: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.project.findFirst({ where: { id: params.projectId, userId: session.user.id } });
  if (!project?.script || !project.language) return NextResponse.json({ error: "Script or language missing" }, { status: 400 });

  let audioResponse = await vastClients.generateAudio(project.script, project.language === "AR" ? "Arabic" : "French");

  for (let i = 0; i < 5 && !audioResponse.audioUrl; i += 1) {
    await wait(2000);
    audioResponse = await vastClients.generateAudio(project.script, project.language === "AR" ? "Arabic" : "French");
  }

  if (!audioResponse.audioUrl) return NextResponse.json({ error: "Audio non prêt" }, { status: 504 });

  await prisma.project.update({ where: { id: project.id }, data: { audioUrl: audioResponse.audioUrl } });
  return NextResponse.json({ audioUrl: audioResponse.audioUrl });
}
