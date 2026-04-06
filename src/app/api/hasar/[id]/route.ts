import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { checkPermission } from "@/lib/permissions";

const updateSchema = z.object({
  durum: z.string().optional(),
  maliyet: z.coerce.number().optional(),
  notes: z.string().optional().nullable(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await checkPermission("damage", "edit"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updated = await prisma.damage.update({ where: { id }, data: parsed.data as never });
  return NextResponse.json(updated);
}
