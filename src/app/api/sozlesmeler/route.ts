import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaginationParams } from "@/lib/pagination";
import { contractCreateSchema } from "@/lib/validators/contract";
import { checkPermission } from "@/lib/permissions";

async function generateContractNo(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `FLO-${year}-`;
  const last = await prisma.contract.findFirst({
    where: { sozlesmeNo: { startsWith: prefix } },
    orderBy: { sozlesmeNo: "desc" },
  });

  if (!last) return `${prefix}00001`;
  const lastNum = parseInt(last.sozlesmeNo.replace(prefix, ""));
  return `${prefix}${String(lastNum + 1).padStart(5, "0")}`;
}

export async function GET(req: NextRequest) {
  const auth = await checkPermission("contracts", "view"); if (!auth.authorized) return auth.response;
  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";
  const durum = searchParams.get("durum") || "";

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { sozlesmeNo: { contains: search } },
      { vehicle: { plaka: { contains: search } } },
      { customer: { ad: { contains: search } } },
      { customer: { firmaAdi: { contains: search } } },
    ];
  }
  if (durum) where.durum = durum;

  const [data, total] = await Promise.all([
    prisma.contract.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        vehicle: { select: { plaka: true, marka: true, model: true } },
        customer: { select: { ad: true, soyad: true, firmaAdi: true, tip: true } },
      },
    }),
    prisma.contract.count({ where }),
  ]);

  return NextResponse.json({ data, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("contracts", "create"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = contractCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  // Check vehicle availability
  const vehicle = await prisma.vehicle.findUnique({ where: { id: parsed.data.vehicleId } });
  if (!vehicle) return NextResponse.json({ error: "Araç bulunamadı" }, { status: 404 });
  if (vehicle.durum !== "musait") return NextResponse.json({ error: "Araç müsait değil" }, { status: 400 });

  const sozlesmeNo = await generateContractNo();

  const contract = await prisma.contract.create({
    data: {
      sozlesmeNo,
      vehicleId: parsed.data.vehicleId,
      customerId: parsed.data.customerId,
      tip: parsed.data.tip,
      baslangicTarihi: new Date(parsed.data.baslangicTarihi),
      bitisTarihi: new Date(parsed.data.bitisTarihi),
      teslimKm: parsed.data.teslimKm,
      gunlukFiyat: parsed.data.gunlukFiyat,
      toplamTutar: parsed.data.toplamTutar,
      depozito: parsed.data.depozito,
      indirim: parsed.data.indirim,
      teslimNotu: parsed.data.teslimNotu,
      ekSurucu: parsed.data.ekSurucu,
      notes: parsed.data.notes,
    },
  });

  // Update vehicle status
  await prisma.vehicle.update({
    where: { id: parsed.data.vehicleId },
    data: { durum: "kirada" },
  });

  // Create cari hesap entry (borc)
  await prisma.cariHesap.create({
    data: {
      customerId: parsed.data.customerId,
      tip: "borc",
      tutar: parsed.data.toplamTutar,
      tarih: new Date(),
      aciklama: `Kiralama sözleşmesi: ${sozlesmeNo}`,
      referansId: contract.id,
      referansTip: "contract",
    },
  });

  return NextResponse.json(contract, { status: 201 });
}
