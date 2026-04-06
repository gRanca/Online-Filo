import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaginationParams } from "@/lib/pagination";
import { customerCreateSchema } from "@/lib/validators/customer";
import { checkPermission } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  const auth = await checkPermission("customers", "view");
  if (!auth.authorized) return auth.response;
  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";
  const tip = searchParams.get("tip") || "";

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { ad: { contains: search } },
      { soyad: { contains: search } },
      { firmaAdi: { contains: search } },
      { tcKimlik: { contains: search } },
      { telefon: { contains: search } },
    ];
  }
  if (tip) where.tip = tip;

  const [data, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        contracts: {
          where: { durum: "aktif" },
          include: {
            vehicle: {
              select: { id: true, plaka: true, marka: true, model: true },
            },
          },
        },
      },
    }),
    prisma.customer.count({ where }),
  ]);

  return NextResponse.json({ data, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("customers", "create");
  if (!auth.authorized) return auth.response;

  const body = await req.json();
  const parsed = customerCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = { ...parsed.data } as Record<string, unknown>;
  if (data.dogumTarihi) data.dogumTarihi = new Date(data.dogumTarihi as string);
  if (data.ehliyetTarihi) data.ehliyetTarihi = new Date(data.ehliyetTarihi as string);

  try {
    const customer = await prisma.customer.create({ data: data as never });
    return NextResponse.json(customer, { status: 201 });
  } catch (e: unknown) {
    const error = e as { code?: string };
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Bu TC/Vergi No zaten kayıtlı" }, { status: 409 });
    }
    throw e;
  }
}
