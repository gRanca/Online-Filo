import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaginationParams } from "@/lib/pagination";
import { checkPermission } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  const auth = await checkPermission("sms_send", "view"); if (!auth.authorized) return auth.response;
  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = getPaginationParams(searchParams);
  const durum = searchParams.get("durum") || "";
  const tip = searchParams.get("tip") || "";

  const where: Record<string, unknown> = {};
  if (durum) where.durum = durum;
  if (tip) where.tip = tip;

  const [data, total] = await Promise.all([
    prisma.smsLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { ad: true, soyad: true, firmaAdi: true, tip: true } },
        template: { select: { ad: true } },
      },
    }),
    prisma.smsLog.count({ where }),
  ]);

  return NextResponse.json({ data, total, page, totalPages: Math.ceil(total / limit) });
}
