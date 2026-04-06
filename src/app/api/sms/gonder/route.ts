import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { smsSendSchema } from "@/lib/validators/sms";
import { checkPermission } from "@/lib/permissions";

export async function POST(req: NextRequest) {
  const auth = await checkPermission("sms_send", "create"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = smsSendSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const log = await prisma.smsLog.create({
    data: {
      templateId: parsed.data.templateId || null,
      customerId: parsed.data.customerId || null,
      telefon: parsed.data.telefon,
      mesaj: parsed.data.mesaj,
      durum: "bekliyor",
      tip: "manuel",
    },
  });

  return NextResponse.json(log, { status: 201 });
}
