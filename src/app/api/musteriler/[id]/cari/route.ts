import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPermission } from "@/lib/permissions";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await checkPermission("cari", "view");
  if (!auth.authorized) return auth.response;

  const [entries, totals] = await Promise.all([
    prisma.cariHesap.findMany({
      where: { customerId: id },
      orderBy: { tarih: "desc" },
      take: 100,
    }),
    prisma.cariHesap.groupBy({
      by: ["tip"],
      where: { customerId: id },
      _sum: { tutar: true },
    }),
  ]);

  const borc = totals.find((t) => t.tip === "borc")?._sum.tutar || 0;
  const alacak = totals.find((t) => t.tip === "alacak")?._sum.tutar || 0;
  const bakiye = alacak - borc;

  return NextResponse.json({ entries, borc, alacak, bakiye });
}
