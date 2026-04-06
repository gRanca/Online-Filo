import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { smsBulkSendSchema } from "@/lib/validators/sms";
import { renderSmsTemplate } from "@/lib/sms";
import { checkPermission } from "@/lib/permissions";

export async function POST(req: NextRequest) {
  const auth = await checkPermission("sms_send", "create"); if (!auth.authorized) return auth.response;
  const body = await req.json();
  const parsed = smsBulkSendSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const template = await prisma.smsTemplate.findUnique({ where: { id: parsed.data.templateId } });
  if (!template) return NextResponse.json({ error: "Şablon bulunamadı" }, { status: 404 });

  const customers = await prisma.customer.findMany({
    where: { id: { in: parsed.data.customerIds } },
    include: {
      contracts: {
        where: { durum: "aktif" },
        take: 1,
        include: { vehicle: { select: { plaka: true } } },
      },
    },
  });

  const logs = [];
  for (const customer of customers) {
    const name = customer.tip === "kurumsal"
      ? (customer.firmaAdi || "")
      : `${customer.ad || ""} ${customer.soyad || ""}`;
    const contract = customer.contracts[0];

    const mesaj = renderSmsTemplate(template.icerik, {
      "{musteriAd}": name,
      "{plaka}": contract?.vehicle?.plaka || "",
      "{sozlesmeNo}": contract?.sozlesmeNo || "",
      "{bitisTarihi}": contract ? new Date(contract.bitisTarihi).toLocaleDateString("tr-TR") : "",
      "{tutar}": contract ? `${contract.toplamTutar.toLocaleString("tr-TR")} TL` : "",
      "{tarih}": new Date().toLocaleDateString("tr-TR"),
    });

    logs.push({
      templateId: template.id,
      customerId: customer.id,
      telefon: customer.telefon,
      mesaj,
      durum: "bekliyor",
      tip: "toplu",
    });
  }

  const count = await prisma.smsLog.createMany({ data: logs });

  return NextResponse.json({ gonderilen: count.count }, { status: 201 });
}
