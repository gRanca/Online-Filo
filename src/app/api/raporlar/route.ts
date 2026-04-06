import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPermission } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  const auth = await checkPermission("reports", "view"); if (!auth.authorized) return auth.response;
  const { searchParams } = new URL(req.url);
  const tip = searchParams.get("tip") || "gelir";
  const baslangic = searchParams.get("baslangic") || new Date(new Date().getFullYear(), 0, 1).toISOString();
  const bitis = searchParams.get("bitis") || new Date().toISOString();

  const startDate = new Date(baslangic);
  const endDate = new Date(bitis);

  if (tip === "gelir") {
    const payments = await prisma.payment.findMany({
      where: { odemeTarihi: { gte: startDate, lte: endDate } },
      include: { customer: { select: { ad: true, soyad: true, firmaAdi: true, tip: true } } },
      orderBy: { odemeTarihi: "desc" },
    });

    const total = payments.reduce((s, p) => s + p.tutar, 0);

    // Group by month
    const monthly: Record<string, number> = {};
    for (const p of payments) {
      const key = `${p.odemeTarihi.getFullYear()}-${String(p.odemeTarihi.getMonth() + 1).padStart(2, "0")}`;
      monthly[key] = (monthly[key] || 0) + p.tutar;
    }

    return NextResponse.json({ payments, total, monthly });
  }

  if (tip === "gider") {
    const expenses = await prisma.expense.findMany({
      where: { tarih: { gte: startDate, lte: endDate } },
      include: { vehicle: { select: { plaka: true, marka: true, model: true } } },
      orderBy: { tarih: "desc" },
    });

    const total = expenses.reduce((s, e) => s + e.tutar, 0);

    // Group by category
    const byCategory: Record<string, number> = {};
    for (const e of expenses) {
      byCategory[e.kategori] = (byCategory[e.kategori] || 0) + e.tutar;
    }

    return NextResponse.json({ expenses, total, byCategory });
  }

  if (tip === "arac-kullanim") {
    const vehicles = await prisma.vehicle.findMany({
      select: {
        id: true, plaka: true, marka: true, model: true, durum: true,
        _count: { select: { contracts: true } },
      },
      orderBy: { plaka: "asc" },
    });

    const activeContracts = await prisma.contract.groupBy({
      by: ["vehicleId"],
      where: { durum: "aktif" },
      _count: true,
    });

    const activeMap = new Map(activeContracts.map((a) => [a.vehicleId, a._count]));

    const result = vehicles.map((v) => ({
      ...v,
      toplamKiralama: v._count.contracts,
      aktifKiralama: activeMap.get(v.id) || 0,
    }));

    return NextResponse.json({ vehicles: result });
  }

  return NextResponse.json({ error: "Geçersiz rapor tipi" }, { status: 400 });
}
