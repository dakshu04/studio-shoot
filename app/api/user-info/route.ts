// /app/api/user-info/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      name: true,
      email: true,
      credits: true,
      photos: {
        orderBy: { createdAt: "desc" }, // newest first
        select: {
          id: true,
          style: true,
          inputUrl: true,
          outputUrl: true,
          createdAt: true,
        },
      },
    },
  });

  return NextResponse.json(user);
}
