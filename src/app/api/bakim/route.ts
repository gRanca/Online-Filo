import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaginationParams } from "@/lib/pagination";
import { z } from "zod";
import { checkPermission } from "@/lib/permissions";

const maintenanceSchema = z.object({
  vehicleId: z.string().min(1),
  tip: z.string().min(1),
  aciklama: z.string().min(1),
  baslangic: z.string().min(1),
  bitis: z.string().optional().nullable(),
  km: z.coerce.number().optional().nullable(),
  maliyet: z.coerce.number().min(0).default(0),
  servis: z.string().optional().nullable(),
  durum: z.string().default("devam"),
  notes: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const auth = await checkPermission("maintenance", "view"); if (!auth.authorized) return auth.response;
  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { aciklama: { contains: search } },
      { servis: { contains: search } },
      { vehicle: { plaka: { contains: search } } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.maintenance.findMany({
      where, skip, take: limit, orderBy: { baslangic: "desc" },
      include: { vehicle: { select: { plaka: true, marka: true, model: true } } },
    }),
    prisma.maintenance.count({ where }),
  ]);

  return NextResponse.json({ data, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("maintenance", "create"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = maintenanceSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const maintenance = await prisma.maintenance.create({
    data: {
      ...parsed.data,
      baslangic: new Date(parsed.data.baslangic),
      bitis: parsed.data.bitis ? new Date(parsed.data.bitis) : null,
    },
  });

  // If status is "devam", update vehicle to bakimda
  if (parsed.data.durum === "devam") {
    await prisma.vehicle.update({
      where: { id: parsed.data.vehicleId },
      data: { durum: "bakimda" },
    });
  }

  return NextResponse.json(maintenance, { status: 201 });
}
