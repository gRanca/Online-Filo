import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPermission } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  const auth = await checkPermission("hgs", "view");
  if (!auth.authorized) return auth.response;

  const { searchParams } = new URL(req.url);
  const vehicleId = searchParams.get("vehicleId");
  const durum = searchParams.get("durum");

  const where: Record<string, unknown> = {};
  if (vehicleId) where.vehicleId = vehicleId;
  if (durum) where.durum = durum;

  const cezalar = await prisma.hgsCeza.findMany({
    where,
    include: { vehicle: { select: { id: true, plaka: true, marka: true, model: true } } },
    orderBy: { gecisTarihi: "desc" },
  });

  return NextResponse.json(cezalar);
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("hgs", "create");
  if (!auth.authorized) return auth.response;

  const body = await req.json();
  const { vehicleId, gecisNoktasi, gecisTarihi, tutar, cezaTutari, durum, notes } = body;

  if (!vehicleId || !gecisNoktasi || !gecisTarihi || tutar == null) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik" }, { status: 400 });
  }

  const ceza = await prisma.hgsCeza.create({
    data: {
      vehicleId,
      gecisNoktasi,
      gecisTarihi: new Date(gecisTarihi),
      tutar: parseFloat(tutar),
      cezaTutari: cezaTutari ? parseFloat(cezaTutari) : 0,
      durum: durum || "odenmemis",
      notes,
    },
  });

  return NextResponse.json(ceza, { status: 201 });
}
