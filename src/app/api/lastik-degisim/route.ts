import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPermission } from "@/lib/permissions";

export async function GET() {
  const auth = await checkPermission("tire", "view"); if (!auth.authorized) return auth.response;
  const now = new Date();
  const month = now.getMonth(); // 0-indexed: 0=Jan, 10=Nov

  // Kış lastik sezonu: Kasım-Mart (ay 10,11,0,1,2)
  // Yaz lastik sezonu: Nisan-Ekim (ay 3-9)
  const isWinterSeason = month >= 10 || month <= 2;
  const currentSeason = isWinterSeason ? "kis" : "yaz";
  const seasonLabel = isWinterSeason ? "Kış" : "Yaz";

  // Get all vehicles with their tire info
  const vehicles = await prisma.vehicle.findMany({
    where: { durum: { not: "pasif" } },
    select: {
      id: true,
      plaka: true,
      marka: true,
      model: true,
      modelYili: true,
      km: true,
      lastikTipi: true,
      lastikDegisimTarihi: true,
      lastikKm: true,
    },
    orderBy: { plaka: "asc" },
  });

  // Categorize vehicles
  const needsChange = vehicles.filter((v) => {
    if (!v.lastikTipi) return true; // no tire info = needs attention
    if (v.lastikTipi === "dort_mevsim") return false; // 4 season tires ok
    return v.lastikTipi !== currentSeason; // wrong season tire
  });

  const alreadyChanged = vehicles.filter((v) => {
    if (!v.lastikTipi) return false;
    if (v.lastikTipi === "dort_mevsim") return true;
    return v.lastikTipi === currentSeason;
  });

  // Vehicles with high km since last tire change (>40000 km)
  const needsNewTires = vehicles.filter((v) => {
    if (!v.lastikKm) return false;
    return v.km - v.lastikKm > 40000;
  });

  return NextResponse.json({
    currentSeason,
    seasonLabel,
    totalVehicles: vehicles.length,
    needsChange,
    alreadyChanged,
    needsNewTires,
    needsChangeCount: needsChange.length,
    alreadyChangedCount: alreadyChanged.length,
    needsNewTiresCount: needsNewTires.length,
  });
}

export async function PUT(req: NextRequest) {
  const auth = await checkPermission("tire", "edit"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const { vehicleId, lastikTipi } = body;

  if (!vehicleId || !lastikTipi) {
    return NextResponse.json({ error: "vehicleId ve lastikTipi zorunludur" }, { status: 400 });
  }

  const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
  if (!vehicle) return NextResponse.json({ error: "Araç bulunamadı" }, { status: 404 });

  const updated = await prisma.vehicle.update({
    where: { id: vehicleId },
    data: {
      lastikTipi,
      lastikDegisimTarihi: new Date(),
      lastikKm: vehicle.km,
    },
  });

  return NextResponse.json(updated);
}
