import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { smsTemplateSchema } from "@/lib/validators/sms";
import { checkPermission } from "@/lib/permissions";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await checkPermission("sms_manage", "view"); if (!auth.authorized) return auth.response;
  const { id } = await params;
  const template = await prisma.smsTemplate.findUnique({ where: { id } });
  if (!template) return NextResponse.json({ error: "Şablon bulunamadı" }, { status: 404 });
  return NextResponse.json(template);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await checkPermission("sms_manage", "edit"); if (!auth.authorized) return auth.response;
  const { id } = await params;
  const body = await req.json();
  const parsed = smsTemplateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  try {
    const template = await prisma.smsTemplate.update({ where: { id }, data: parsed.data });
    return NextResponse.json(template);
  } catch {
    return NextResponse.json({ error: "Şablon bulunamadı" }, { status: 404 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await checkPermission("sms_manage", "delete"); if (!auth.authorized) return auth.response;
  const { id } = await params;
  try {
    await prisma.smsTemplate.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Şablon silinemedi" }, { status: 400 });
  }
}
