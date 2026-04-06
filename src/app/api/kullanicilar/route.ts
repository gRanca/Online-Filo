import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { checkPermission } from "@/lib/permissions";

export async function GET() {
  const auth = await checkPermission("users", "view"); if (!auth.authorized) return auth.response;
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, active: true, lockedAt: true, failedAttempts: true, mustChangePassword: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(users);
}

const createSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.string().default("operator"),
});

export async function POST(req: NextRequest) {
  const auth = await checkPermission("users", "create"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return NextResponse.json({ error: "Bu email zaten kayıtlı" }, { status: 409 });

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({
    data: { name: parsed.data.name, email: parsed.data.email, passwordHash, role: parsed.data.role },
  });

  return NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role }, { status: 201 });
}
