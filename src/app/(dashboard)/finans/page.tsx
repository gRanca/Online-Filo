"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { formatTL } from "@/lib/format";
import { TrendingUp, TrendingDown, Wallet } from "lucide-react";

type Summary = {
  aylikGelir: number;
  aylikGider: number;
  aylikKar: number;
  toplamGelir: number;
  toplamGider: number;
  toplamKar: number;
};

export default function FinancePage() {
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    fetch("/api/finans/ozet").then((r) => r.json()).then(setSummary);
  }, []);

  const cards = summary ? [
    { label: "Bu Ay Gelir", value: formatTL(summary.aylikGelir), icon: TrendingUp, color: "text-green-600" },
    { label: "Bu Ay Gider", value: formatTL(summary.aylikGider), icon: TrendingDown, color: "text-red-600" },
    { label: "Bu Ay Kar", value: formatTL(summary.aylikKar), icon: Wallet, color: summary.aylikKar >= 0 ? "text-green-600" : "text-red-600" },
    { label: "Toplam Gelir", value: formatTL(summary.toplamGelir), icon: TrendingUp, color: "text-green-600" },
    { label: "Toplam Gider", value: formatTL(summary.toplamGider), icon: TrendingDown, color: "text-red-600" },
    { label: "Toplam Kar", value: formatTL(summary.toplamKar), icon: Wallet, color: summary.toplamKar >= 0 ? "text-green-600" : "text-red-600" },
  ] : [];

  return (
    <div>
      <PageHeader title="Finans" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Finans" }]} />

      {summary ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cards.map((c) => (
            <div key={c.label} className="rounded-lg border border-border p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{c.label}</span>
                <c.icon className={`h-5 w-5 ${c.color}`} />
              </div>
              <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-border p-6"><div className="h-8 w-32 animate-pulse rounded bg-muted" /></div>
          ))}
        </div>
      )}
    </div>
  );
}
