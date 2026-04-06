import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contractReturnSchema } from "@/lib/validators/contract";
import { checkPermission } from "@/lib/permissions";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await checkPermission("contracts", "edit"); if (!auth.authorized) return auth.response;
  const { id } = await params;
  const body = await req.json();
  const parsed = contractReturnSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract) return NextResponse.json({ error: "Sözleşme bulunamadı" }, { status: 404 });
  if (contract.durum !== "aktif") return NextResponse.json({ error: "Sözleşme aktif değil" }, { status: 400 });

  // Update contract
  await prisma.contract.update({
    where: { id },
    data: {
      durum: "tamamlandi",
      iadeTarihi: new Date(parsed.data.iadeTarihi),
      iadeKm: parsed.data.iadeKm,
      iadeNotu: parsed.data.iadeNotu,
    },
  });

  // Update vehicle: set status to musait and update km
  await prisma.vehicle.update({
    where: { id: contract.vehicleId },
    data: { durum: "musait", km: parsed.data.iadeKm },
  });

  return NextResponse.json({ ok: true });
}
