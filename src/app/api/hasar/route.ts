import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaginationParams } from "@/lib/pagination";
import { z } from "zod";
import { checkPermission } from "@/lib/permissions";

const damageSchema = z.object({
  vehicleId: z.string().min(1),
  contractId: z.string().optional().nullable(),
  tarih: z.string().min(1),
  aciklama: z.string().min(1),
  konum: z.string().optional().nullable(),
  siddet: z.string().default("hafif"),
  maliyet: z.coerce.number().min(0).default(0),
  sigortaKapsaminda: z.boolean().default(false),
  durum: z.string().default("acik"),
  notes: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const auth = await checkPermission("damage", "view"); if (!auth.authorized) return auth.response;
  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { aciklama: { contains: search } },
      { vehicle: { plaka: { contains: search } } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.damage.findMany({
      where, skip, take: limit, orderBy: { tarih: "desc" },
      include: { vehicle: { select: { plaka: true, marka: true, model: true } } },
    }),
    prisma.damage.count({ where }),
  ]);

  return NextResponse.json({ data, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("damage", "create"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = damageSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const damage = await prisma.damage.create({
    data: { ...parsed.data, tarih: new Date(parsed.data.tarih) },
  });

  return NextResponse.json(damage, { status: 201 });
}
