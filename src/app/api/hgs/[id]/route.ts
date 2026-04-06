import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPermission } from "@/lib/permissions";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await checkPermission("hgs", "view");
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  const ceza = await prisma.hgsCeza.findUnique({
    where: { id },
    include: { vehicle: { select: { id: true, plaka: true, marka: true, model: true } } },
  });

  if (!ceza) return NextResponse.json({ error: "Kayıt bulunamadı" }, { status: 404 });
  return NextResponse.json(ceza);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await checkPermission("hgs", "edit");
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.gecisNoktasi !== undefined) data.gecisNoktasi = body.gecisNoktasi;
  if (body.gecisTarihi !== undefined) data.gecisTarihi = new Date(body.gecisTarihi);
  if (body.tutar !== undefined) data.tutar = parseFloat(body.tutar);
  if (body.cezaTutari !== undefined) data.cezaTutari = parseFloat(body.cezaTutari);
  if (body.durum !== undefined) data.durum = body.durum;
  if (body.notes !== undefined) data.notes = body.notes;
  if (body.durum === "odendi") data.odemeTarihi = new Date();

  const ceza = await prisma.hgsCeza.update({ where: { id }, data });
  return NextResponse.json(ceza);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await checkPermission("hgs", "delete");
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  await prisma.hgsCeza.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
