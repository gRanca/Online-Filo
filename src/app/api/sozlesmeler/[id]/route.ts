import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPermission } from "@/lib/permissions";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await checkPermission("contracts", "view"); if (!auth.authorized) return auth.response;
  const contract = await prisma.contract.findUnique({
    where: { id },
    include: {
      vehicle: true,
      customer: true,
      payments: { orderBy: { odemeTarihi: "desc" } },
      damages: { orderBy: { tarih: "desc" } },
    },
  });

  if (!contract) return NextResponse.json({ error: "Sözleşme bulunamadı" }, { status: 404 });
  return NextResponse.json(contract);
}
