import { Language } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vastClients } from "@/lib/vast-clients";

export async function POST(request: Request, { params }: { params: { projectId: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { language, idea } = await request.json();
  const langValue = language === "AR" ? "Arabe" : "Français";

  const project = await prisma.project.findFirst({ where: { id: params.projectId, userId: session.user.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const prompt = `Generate a detailed ${langValue} script for a short video based on this idea: ${idea}. Make it engaging, structured for TTS, ~2-5 minutes long.`;
  const scriptResult = await vastClients.generateScript(prompt, langValue);

  const updatedProject = await prisma.project.update({
    where: { id: project.id },
    data: { language: language as Language, idea, script: scriptResult.script }
  });

  return NextResponse.json({ project: updatedProject, script: scriptResult.script });
}
