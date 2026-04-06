import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPermission } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  const auth = await checkPermission("tracking", "view");
  if (!auth.authorized) return auth.response;

  const { searchParams } = new URL(req.url);
  const vehicleId = searchParams.get("vehicleId");

  if (vehicleId) {
    const locations = await prisma.vehicleLocation.findMany({
      where: { vehicleId },
      include: { vehicle: { select: { id: true, plaka: true, marka: true, model: true, durum: true } } },
      orderBy: { kayitZamani: "desc" },
      take: 50,
    });
    return NextResponse.json(locations);
  }

  const vehicles = await prisma.vehicle.findMany({
    where: { durum: { not: "pasif" } },
    select: {
      id: true, plaka: true, marka: true, model: true, durum: true,
      locations: { orderBy: { kayitZamani: "desc" }, take: 1 },
    },
    orderBy: { plaka: "asc" },
  });

  const result = vehicles.map((v) => ({
    id: v.id, plaka: v.plaka, marka: v.marka, model: v.model, durum: v.durum,
    sonKonum: v.locations[0] || null,
  }));

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("tracking", "create");
  if (!auth.authorized) return auth.response;

  const body = await req.json();
  const { vehicleId, enlem, boylam, hiz, yon, adres, motor } = body;

  if (!vehicleId || enlem == null || boylam == null) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik" }, { status: 400 });
  }

  const location = await prisma.vehicleLocation.create({
    data: {
      vehicleId, enlem: parseFloat(enlem), boylam: parseFloat(boylam),
      hiz: hiz ? parseFloat(hiz) : 0, yon: yon ? parseFloat(yon) : 0, adres, motor: motor ?? false,
    },
  });

  return NextResponse.json(location, { status: 201 });
}
