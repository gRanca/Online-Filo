import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkPermission } from "@/lib/permissions";

export async function GET() {
  const auth = await checkPermission("expenses", "view"); if (!auth.authorized) return auth.response;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const [monthlyPayments, monthlyExpenses, totalPayments, totalExpenses] = await Promise.all([
    prisma.payment.aggregate({
      _sum: { tutar: true },
      where: { odemeTarihi: { gte: startOfMonth, lte: endOfMonth } },
    }),
    prisma.expense.aggregate({
      _sum: { tutar: true },
      where: { tarih: { gte: startOfMonth, lte: endOfMonth } },
    }),
    prisma.payment.aggregate({ _sum: { tutar: true } }),
    prisma.expense.aggregate({ _sum: { tutar: true } }),
  ]);

  return NextResponse.json({
    aylikGelir: monthlyPayments._sum.tutar || 0,
    aylikGider: monthlyExpenses._sum.tutar || 0,
    aylikKar: (monthlyPayments._sum.tutar || 0) - (monthlyExpenses._sum.tutar || 0),
    toplamGelir: totalPayments._sum.tutar || 0,
    toplamGider: totalExpenses._sum.tutar || 0,
    toplamKar: (totalPayments._sum.tutar || 0) - (totalExpenses._sum.tutar || 0),
  });
}
