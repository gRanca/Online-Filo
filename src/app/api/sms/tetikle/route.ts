import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { renderSmsTemplate } from "@/lib/sms";
import { checkPermission } from "@/lib/permissions";

export async function POST() {
  const auth = await checkPermission("sms_manage", "create"); if (!auth.authorized) return auth.response;
  const now = new Date();
  const rules = await prisma.smsAutoRule.findMany({
    where: { aktif: true },
    include: { template: true },
  });

  let totalCreated = 0;

  for (const rule of rules) {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + rule.gunOnce);
    const targetStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    const targetEnd = new Date(targetStart);
    targetEnd.setDate(targetEnd.getDate() + 1);

    if (rule.tetikleyici === "iade_oncesi") {
      const contracts = await prisma.contract.findMany({
        where: {
          durum: "aktif",
          bitisTarihi: { gte: now, lte: targetEnd },
        },
        include: {
          customer: true,
          vehicle: { select: { plaka: true } },
        },
      });

      for (const contract of contracts) {
        const existing = await prisma.smsLog.findFirst({
          where: { autoRuleId: rule.id, referansId: contract.id },
        });
        if (existing) continue;

        const name = contract.customer.tip === "kurumsal"
          ? (contract.customer.firmaAdi || "")
          : `${contract.customer.ad || ""} ${contract.customer.soyad || ""}`;

        const mesaj = renderSmsTemplate(rule.template.icerik, {
          "{musteriAd}": name,
          "{plaka}": contract.vehicle.plaka,
          "{sozlesmeNo}": contract.sozlesmeNo,
          "{bitisTarihi}": new Date(contract.bitisTarihi).toLocaleDateString("tr-TR"),
          "{tutar}": `${contract.toplamTutar.toLocaleString("tr-TR")} TL`,
          "{tarih}": new Date().toLocaleDateString("tr-TR"),
        });

        await prisma.smsLog.create({
          data: {
            templateId: rule.template.id,
            customerId: contract.customerId,
            autoRuleId: rule.id,
            telefon: contract.customer.telefon,
            mesaj,
            durum: "bekliyor",
            tip: "otomatik",
            referansId: contract.id,
            referansTip: "contract",
          },
        });
        totalCreated++;
      }
    }

    if (rule.tetikleyici === "sigorta_bitis") {
      const vehicles = await prisma.vehicle.findMany({
        where: { sigortaBitis: { gte: now, lte: targetEnd } },
        include: {
          contracts: {
            where: { durum: "aktif" },
            take: 1,
            include: { customer: true },
          },
        },
      });

      for (const vehicle of vehicles) {
        const contract = vehicle.contracts[0];
        if (!contract) continue;

        const existing = await prisma.smsLog.findFirst({
          where: { autoRuleId: rule.id, referansId: vehicle.id },
        });
        if (existing) continue;

        const name = contract.customer.tip === "kurumsal"
          ? (contract.customer.firmaAdi || "")
          : `${contract.customer.ad || ""} ${contract.customer.soyad || ""}`;

        const mesaj = renderSmsTemplate(rule.template.icerik, {
          "{musteriAd}": name,
          "{plaka}": vehicle.plaka,
          "{tarih}": vehicle.sigortaBitis ? new Date(vehicle.sigortaBitis).toLocaleDateString("tr-TR") : "",
          "{sozlesmeNo}": contract.sozlesmeNo,
          "{bitisTarihi}": "",
          "{tutar}": "",
        });

        await prisma.smsLog.create({
          data: {
            templateId: rule.template.id,
            customerId: contract.customerId,
            autoRuleId: rule.id,
            telefon: contract.customer.telefon,
            mesaj,
            durum: "bekliyor",
            tip: "otomatik",
            referansId: vehicle.id,
            referansTip: "vehicle",
          },
        });
        totalCreated++;
      }
    }

    if (rule.tetikleyici === "muayene_bitis") {
      const vehicles = await prisma.vehicle.findMany({
        where: { muayeneBitis: { gte: now, lte: targetEnd } },
        include: {
          contracts: {
            where: { durum: "aktif" },
            take: 1,
            include: { customer: true },
          },
        },
      });

      for (const vehicle of vehicles) {
        const contract = vehicle.contracts[0];
        if (!contract) continue;

        const existing = await prisma.smsLog.findFirst({
          where: { autoRuleId: rule.id, referansId: vehicle.id },
        });
        if (existing) continue;

        const name = contract.customer.tip === "kurumsal"
          ? (contract.customer.firmaAdi || "")
          : `${contract.customer.ad || ""} ${contract.customer.soyad || ""}`;

        const mesaj = renderSmsTemplate(rule.template.icerik, {
          "{musteriAd}": name,
          "{plaka}": vehicle.plaka,
          "{tarih}": vehicle.muayeneBitis ? new Date(vehicle.muayeneBitis).toLocaleDateString("tr-TR") : "",
          "{sozlesmeNo}": contract.sozlesmeNo,
          "{bitisTarihi}": "",
          "{tutar}": "",
        });

        await prisma.smsLog.create({
          data: {
            templateId: rule.template.id,
            customerId: contract.customerId,
            autoRuleId: rule.id,
            telefon: contract.customer.telefon,
            mesaj,
            durum: "bekliyor",
            tip: "otomatik",
            referansId: vehicle.id,
            referansTip: "vehicle",
          },
        });
        totalCreated++;
      }
    }

    if (rule.tetikleyici === "mevsim_degisimi") {
      // Kasım-Mart = Kış, Nisan-Ekim = Yaz
      const month = now.getMonth();
      const isWinterSeason = month >= 10 || month <= 2;
      const expectedTire = isWinterSeason ? "kis" : "yaz";

      const vehicles = await prisma.vehicle.findMany({
        where: {
          durum: "kirada",
          OR: [
            { lastikTipi: null },
            { lastikTipi: { not: expectedTire } },
          ],
        },
        include: {
          contracts: {
            where: { durum: "aktif" },
            take: 1,
            include: { customer: true },
          },
        },
      });

      for (const vehicle of vehicles) {
        const contract = vehicle.contracts[0];
        if (!contract) continue;

        const todayStr = now.toISOString().split("T")[0];
        const existing = await prisma.smsLog.findFirst({
          where: {
            autoRuleId: rule.id,
            referansId: vehicle.id,
            createdAt: { gte: new Date(todayStr) },
          },
        });
        if (existing) continue;

        const name = contract.customer.tip === "kurumsal"
          ? (contract.customer.firmaAdi || "")
          : `${contract.customer.ad || ""} ${contract.customer.soyad || ""}`;

        const mesaj = renderSmsTemplate(rule.template.icerik, {
          "{musteriAd}": name,
          "{plaka}": vehicle.plaka,
          "{tarih}": now.toLocaleDateString("tr-TR"),
          "{sozlesmeNo}": contract.sozlesmeNo,
          "{bitisTarihi}": "",
          "{tutar}": "",
        });

        await prisma.smsLog.create({
          data: {
            templateId: rule.template.id,
            customerId: contract.customerId,
            autoRuleId: rule.id,
            telefon: contract.customer.telefon,
            mesaj,
            durum: "bekliyor",
            tip: "otomatik",
            referansId: vehicle.id,
            referansTip: "vehicle",
          },
        });
        totalCreated++;
      }
    }
  }

  return NextResponse.json({ success: true, olusturulan: totalCreated });
}
