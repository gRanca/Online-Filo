import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaginationParams } from "@/lib/pagination";
import { vehicleCreateSchema } from "@/lib/validators/vehicle";
import { checkPermission } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  const auth = await checkPermission("vehicles", "view");
  if (!auth.authorized) return auth.response;
  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";
  const durum = searchParams.get("durum") || "";
  const marka = searchParams.get("marka") || "";

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { plaka: { contains: search } },
      { marka: { contains: search } },
      { model: { contains: search } },
    ];
  }
  if (durum) where.durum = durum;
  if (marka) where.marka = marka;

  const [data, total] = await Promise.all([
    prisma.vehicle.findMany({
      where,
      skip,
      take: limit,
      orderBy: { updatedAt: "desc" },
      include: {
        contracts: {
          where: { durum: "aktif" },
          take: 1,
          include: {
            customer: {
              select: { id: true, ad: true, soyad: true, firmaAdi: true, tip: true, tcKimlik: true, vergiNo: true },
            },
          },
        },
      },
    }),
    prisma.vehicle.count({ where }),
  ]);

  return NextResponse.json({
    data,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("vehicles", "create");
  if (!auth.authorized) return auth.response;

  const body = await req.json();
  const parsed = vehicleCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = { ...parsed.data } as Record<string, unknown>;
  if (data.sigortaBitis) data.sigortaBitis = new Date(data.sigortaBitis as string);
  if (data.muayeneBitis) data.muayeneBitis = new Date(data.muayeneBitis as string);
  if (data.kaskoVade) data.kaskoVade = new Date(data.kaskoVade as string);

  try {
    const vehicle = await prisma.vehicle.create({ data: data as never });
    return NextResponse.json(vehicle, { status: 201 });
  } catch (e: unknown) {
    const error = e as { code?: string };
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Bu plaka zaten kayıtlı" }, { status: 409 });
    }
    throw e;
  }
}
