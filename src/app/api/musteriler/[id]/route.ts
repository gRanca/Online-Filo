import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { customerCreateSchema } from "@/lib/validators/customer";
import { checkPermission } from "@/lib/permissions";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await checkPermission("customers", "view");
  if (!auth.authorized) return auth.response;

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      contracts: { orderBy: { createdAt: "desc" }, take: 20, include: { vehicle: true } },
      cariHesap: { orderBy: { tarih: "desc" }, take: 50 },
    },
  });

  if (!customer) return NextResponse.json({ error: "Müşteri bulunamadı" }, { status: 404 });
  return NextResponse.json(customer);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await checkPermission("customers", "edit");
  if (!auth.authorized) return auth.response;

  const body = await req.json();
  const parsed = customerCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = { ...parsed.data } as Record<string, unknown>;
  if (data.dogumTarihi) data.dogumTarihi = new Date(data.dogumTarihi as string);
  if (data.ehliyetTarihi) data.ehliyetTarihi = new Date(data.ehliyetTarihi as string);

  try {
    const customer = await prisma.customer.update({ where: { id }, data: data as never });
    return NextResponse.json(customer);
  } catch (e: unknown) {
    const error = e as { code?: string };
    if (error.code === "P2002") return NextResponse.json({ error: "Bu TC/Vergi No zaten kayıtlı" }, { status: 409 });
    if (error.code === "P2025") return NextResponse.json({ error: "Müşteri bulunamadı" }, { status: 404 });
    throw e;
  }
}
