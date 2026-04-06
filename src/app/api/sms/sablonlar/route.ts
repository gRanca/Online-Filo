import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaginationParams } from "@/lib/pagination";
import { smsTemplateSchema } from "@/lib/validators/sms";
import { checkPermission } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  const auth = await checkPermission("sms_manage", "view"); if (!auth.authorized) return auth.response;
  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";
  const kategori = searchParams.get("kategori") || "";

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [{ ad: { contains: search } }, { icerik: { contains: search } }];
  }
  if (kategori) where.kategori = kategori;

  const [data, total] = await Promise.all([
    prisma.smsTemplate.findMany({ where, skip, take: limit, orderBy: { updatedAt: "desc" } }),
    prisma.smsTemplate.count({ where }),
  ]);

  return NextResponse.json({ data, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("sms_manage", "create"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = smsTemplateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const template = await prisma.smsTemplate.create({ data: parsed.data });
  return NextResponse.json(template, { status: 201 });
}
