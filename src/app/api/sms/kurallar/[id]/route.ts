import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { smsAutoRuleSchema } from "@/lib/validators/sms";
import { checkPermission } from "@/lib/permissions";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await checkPermission("sms_manage", "edit"); if (!auth.authorized) return auth.response;
  const { id } = await params;
  const body = await req.json();
  const parsed = smsAutoRuleSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  try {
    const rule = await prisma.smsAutoRule.update({ where: { id }, data: parsed.data });
    return NextResponse.json(rule);
  } catch {
    return NextResponse.json({ error: "Kural bulunamadı" }, { status: 404 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await checkPermission("sms_manage", "delete"); if (!auth.authorized) return auth.response;
  const { id } = await params;
  try {
    await prisma.smsAutoRule.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Kural silinemedi" }, { status: 400 });
  }
}
