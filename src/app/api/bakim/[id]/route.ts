import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { checkPermission } from "@/lib/permissions";

const updateSchema = z.object({
  durum: z.string().optional(),
  bitis: z.string().optional().nullable(),
  maliyet: z.coerce.number().optional(),
  notes: z.string().optional().nullable(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await checkPermission("maintenance", "edit"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const maintenance = await prisma.maintenance.findUnique({ where: { id } });
  if (!maintenance) return NextResponse.json({ error: "Bakım bulunamadı" }, { status: 404 });

  const data: Record<string, unknown> = { ...parsed.data };
  if (data.bitis) data.bitis = new Date(data.bitis as string);

  const updated = await prisma.maintenance.update({ where: { id }, data: data as never });

  // If completed, set vehicle back to musait
  if (parsed.data.durum === "tamamlandi" && maintenance.durum !== "tamamlandi") {
    await prisma.vehicle.update({
      where: { id: maintenance.vehicleId },
      data: { durum: "musait" },
    });
  }

  return NextResponse.json(updated);
}
