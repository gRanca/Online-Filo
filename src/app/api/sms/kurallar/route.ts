import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { smsAutoRuleSchema } from "@/lib/validators/sms";
import { checkPermission } from "@/lib/permissions";

export async function GET() {
  const auth = await checkPermission("sms_manage", "view"); if (!auth.authorized) return auth.response;
  const data = await prisma.smsAutoRule.findMany({
    orderBy: { createdAt: "desc" },
    include: { template: { select: { ad: true } } },
  });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const auth = await checkPermission("sms_manage", "create"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = smsAutoRuleSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const rule = await prisma.smsAutoRule.create({
    data: parsed.data,
    include: { template: { select: { ad: true } } },
  });
  return NextResponse.json(rule, { status: 201 });
}
