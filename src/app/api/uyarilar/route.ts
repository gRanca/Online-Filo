import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPermission } from "@/lib/permissions";

export async function GET() {
  const auth = await checkPermission("vehicles", "view");
  if (!auth.authorized) return auth.response;
  const now = new Date();
  const in30Days = new Date();
  in30Days.setDate(in30Days.getDate() + 30);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    vehicleCounts,
    totalVehicles,
    activeContracts,
    expiringInsuranceList,
    expiringInspectionList,
    todayReturnsList,
    overdueReturnsList,
    ongoingMaintenanceList,
    odenmemisHgsList,
  ] = await Promise.all([
    prisma.vehicle.groupBy({ by: ["durum"], _count: true }),
    prisma.vehicle.count(),
    prisma.contract.count({ where: { durum: "aktif" } }),
    prisma.vehicle.findMany({
      where: { sigortaBitis: { lte: in30Days, gte: now } },
      select: { id: true, plaka: true, marka: true, model: true, sigortaBitis: true },
      orderBy: { sigortaBitis: "asc" },
    }),
    prisma.vehicle.findMany({
      where: { muayeneBitis: { lte: in30Days, gte: now } },
      select: { id: true, plaka: true, marka: true, model: true, muayeneBitis: true },
      orderBy: { muayeneBitis: "asc" },
    }),
    prisma.contract.findMany({
      where: { durum: "aktif", bitisTarihi: { gte: today, lt: tomorrow } },
      select: {
        id: true, sozlesmeNo: true, bitisTarihi: true,
        vehicle: { select: { id: true, plaka: true, marka: true, model: true } },
        customer: { select: { ad: true, soyad: true, firmaAdi: true, tip: true } },
      },
    }),
    prisma.contract.findMany({
      where: { durum: "aktif", bitisTarihi: { lt: today } },
      select: {
        id: true, sozlesmeNo: true, bitisTarihi: true,
        vehicle: { select: { id: true, plaka: true, marka: true, model: true } },
        customer: { select: { ad: true, soyad: true, firmaAdi: true, tip: true } },
      },
      orderBy: { bitisTarihi: "asc" },
    }),
    prisma.maintenance.findMany({
      where: { durum: "devam" },
      select: {
        id: true, tip: true, aciklama: true, baslangic: true,
        vehicle: { select: { id: true, plaka: true, marka: true, model: true } },
      },
      orderBy: { baslangic: "asc" },
    }),
    prisma.hgsCeza.findMany({
      where: { durum: "odenmemis" },
      select: {
        id: true, gecisNoktasi: true, gecisTarihi: true, tutar: true, cezaTutari: true,
        vehicle: { select: { id: true, plaka: true, marka: true, model: true } },
      },
      orderBy: { gecisTarihi: "desc" },
    }),
  ]);

  const statusCounts: Record<string, number> = {};
  for (const item of vehicleCounts) {
    statusCounts[item.durum] = item._count;
  }

  const doluluk = totalVehicles > 0
    ? Math.round(((statusCounts["kirada"] || 0) / totalVehicles) * 100)
    : 0;

  return NextResponse.json({
    toplamArac: totalVehicles,
    musait: statusCounts["musait"] || 0,
    kirada: statusCounts["kirada"] || 0,
    bakimda: statusCounts["bakimda"] || 0,
    hasarli: statusCounts["hasarli"] || 0,
    pasif: statusCounts["pasif"] || 0,
    dolulukOrani: doluluk,
    aktifSozlesme: activeContracts,
    sigortaSuresiDolan: expiringInsuranceList.length,
    muayeneSuresiDolan: expiringInspectionList.length,
    bugunIade: todayReturnsList.length,
    gecikenlIade: overdueReturnsList.length,
    devamEdenBakim: ongoingMaintenanceList.length,
    odenmemisHgs: odenmemisHgsList.length,
    // Detay listeleri
    sigortaDetay: expiringInsuranceList,
    muayeneDetay: expiringInspectionList,
    bugunIadeDetay: todayReturnsList,
    gecikenIadeDetay: overdueReturnsList,
    bakimDetay: ongoingMaintenanceList,
    hgsDetay: odenmemisHgsList,
  });
}
