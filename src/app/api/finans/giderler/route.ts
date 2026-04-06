import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaginationParams } from "@/lib/pagination";
import { z } from "zod";
import { checkPermission } from "@/lib/permissions";

const expenseSchema = z.object({
  vehicleId: z.string().optional().nullable(),
  kategori: z.string().min(1),
  tutar: z.coerce.number().min(0),
  tarih: z.string().min(1),
  aciklama: z.string().optional().nullable(),
  belgeNo: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const auth = await checkPermission("expenses", "view"); if (!auth.authorized) return auth.response;
  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";
  const kategori = searchParams.get("kategori") || "";

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { aciklama: { contains: search } },
      { belgeNo: { contains: search } },
      { vehicle: { plaka: { contains: search } } },
    ];
  }
  if (kategori) where.kategori = kategori;

  const [data, total] = await Promise.all([
    prisma.expense.findMany({
      where, skip, take: limit, orderBy: { tarih: "desc" },
      include: { vehicle: { select: { plaka: true, marka: true, model: true } } },
    }),
    prisma.expense.count({ where }),
  ]);

  return NextResponse.json({ data, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("expenses", "create"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = expenseSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const expense = await prisma.expense.create({
    data: { ...parsed.data, tarih: new Date(parsed.data.tarih) },
  });

  return NextResponse.json(expense, { status: 201 });
}
