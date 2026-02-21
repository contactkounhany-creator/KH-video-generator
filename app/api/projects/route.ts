import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json({ projects });
}

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const max = await prisma.project.aggregate({
    where: { userId: session.user.id },
    _max: { orderNumber: true }
  });
  const nextNumber = (max._max.orderNumber ?? 0) + 1;

  const project = await prisma.project.create({
    data: {
      userId: session.user.id,
      orderNumber: nextNumber,
      name: `Projet ${nextNumber}`
    }
  });

  return NextResponse.json({ project });
}
