import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaginationParams } from "@/lib/pagination";
import { z } from "zod";
import { checkPermission } from "@/lib/permissions";

const paymentSchema = z.object({
  contractId: z.string().optional().nullable(),
  customerId: z.string().min(1, "Müşteri zorunludur"),
  tip: z.string().min(1),
  tutar: z.coerce.number().min(0),
  odemeYontemi: z.string().min(1),
  odemeTarihi: z.string().min(1),
  aciklama: z.string().optional().nullable(),
  makbuzNo: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const auth = await checkPermission("payments", "view"); if (!auth.authorized) return auth.response;
  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { makbuzNo: { contains: search } },
      { aciklama: { contains: search } },
      { customer: { ad: { contains: search } } },
      { customer: { firmaAdi: { contains: search } } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      skip,
      take: limit,
      orderBy: { odemeTarihi: "desc" },
      include: {
        customer: { select: { ad: true, soyad: true, firmaAdi: true, tip: true } },
        contract: { select: { sozlesmeNo: true } },
      },
    }),
    prisma.payment.count({ where }),
  ]);

  return NextResponse.json({ data, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("payments", "create"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = paymentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const payment = await prisma.payment.create({
    data: {
      ...parsed.data,
      odemeTarihi: new Date(parsed.data.odemeTarihi),
    },
  });

  // Create cari hesap entry (alacak)
  await prisma.cariHesap.create({
    data: {
      customerId: parsed.data.customerId,
      tip: "alacak",
      tutar: parsed.data.tutar,
      tarih: new Date(parsed.data.odemeTarihi),
      aciklama: `Ödeme: ${parsed.data.tip} - ${parsed.data.odemeYontemi}`,
      referansId: payment.id,
      referansTip: "payment",
    },
  });

  return NextResponse.json(payment, { status: 201 });
}
