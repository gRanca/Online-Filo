"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { formatTL, formatDate } from "@/lib/format";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { Download } from "lucide-react";

type ReportTab = "gelir" | "gider" | "arac-kullanim";

export default function ReportsPage() {
  const [tab, setTab] = useState<ReportTab>("gelir");
  const [baslangic, setBaslangic] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]);
  const [bitis, setBitis] = useState(new Date().toISOString().split("T")[0]);
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/raporlar?tip=${tab}&baslangic=${baslangic}&bitis=${bitis}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, [tab, baslangic, bitis]);

  function exportCSV() {
    if (!data) return;
    let csv = "";

    if (tab === "gelir") {
      csv = "Tarih,Müşteri,Tip,Yöntem,Tutar\n";
      const payments = (data.payments || []) as Array<{ odemeTarihi: string; tip: string; odemeYontemi: string; tutar: number; customer: { tip: string; ad: string; soyad: string; firmaAdi: string } }>;
      for (const p of payments) {
        const name = p.customer.tip === "kurumsal" ? p.customer.firmaAdi : `${p.customer.ad} ${p.customer.soyad}`;
        csv += `${formatDate(p.odemeTarihi)},${name},${p.tip},${p.odemeYontemi},${p.tutar}\n`;
      }
    } else if (tab === "gider") {
      csv = "Tarih,Kategori,Araç,Açıklama,Tutar\n";
      const expenses = (data.expenses || []) as Array<{ tarih: string; kategori: string; aciklama: string; tutar: number; vehicle: { plaka: string } | null }>;
      for (const e of expenses) {
        csv += `${formatDate(e.tarih)},${e.kategori},${e.vehicle?.plaka || "-"},${e.aciklama || ""},${e.tutar}\n`;
      }
    }

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rapor_${tab}_${baslangic}_${bitis}.csv`;
    a.click();
  }

  const inputClass = "rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <PageHeader title="Raporlar" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Raporlar" }]} />

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border mb-6">
        {([
          { key: "gelir" as const, label: "Gelir Raporu" },
          { key: "gider" as const, label: "Gider Raporu" },
          { key: "arac-kullanim" as const, label: "Araç Kullanım" },
        ]).map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Date Filters */}
      {tab !== "arac-kullanim" && (
        <div className="flex items-center gap-3 mb-6">
          <input type="date" className={inputClass} value={baslangic} onChange={(e) => setBaslangic(e.target.value)} />
          <span className="text-muted-foreground">-</span>
          <input type="date" className={inputClass} value={bitis} onChange={(e) => setBitis(e.target.value)} />
          <button onClick={exportCSV} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors">
            <Download className="h-4 w-4" /> CSV İndir
          </button>
        </div>
      )}

      {loading && <div className="text-center py-12 text-muted-foreground">Yükleniyor...</div>}

      {/* Gelir Raporu */}
      {!loading && tab === "gelir" && data && (
        <div>
          <div className="rounded-lg bg-green-50 border border-green-200 p-4 mb-4">
            <span className="text-sm text-green-800">Toplam Gelir: </span>
            <span className="text-2xl font-bold text-green-600">{formatTL((data.total || 0) as number)}</span>
          </div>
          {(() => {
            const monthly = data.monthly as Record<string, number> | undefined;
            if (!monthly || Object.keys(monthly).length === 0) return null;
            const maxVal = Math.max(...Object.values(monthly));
            return (
              <div className="rounded-lg border border-border p-4 mb-4">
                <h3 className="font-semibold mb-3">Aylık Dağılım</h3>
                <div className="space-y-2">
                  {Object.entries(monthly).sort().map(([month, amount]) => (
                    <div key={month} className="flex items-center gap-3">
                      <span className="text-sm w-20">{month}</span>
                      <div className="flex-1 bg-muted rounded-full h-6 overflow-hidden">
                        <div className="bg-green-500 h-full rounded-full flex items-center justify-end px-2"
                          style={{ width: `${Math.max(5, (amount / maxVal) * 100)}%` }}>
                          <span className="text-xs text-white font-medium">{formatTL(amount)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Gider Raporu */}
      {!loading && tab === "gider" && data && (
        <div>
          <div className="rounded-lg bg-red-50 border border-red-200 p-4 mb-4">
            <span className="text-sm text-red-800">Toplam Gider: </span>
            <span className="text-2xl font-bold text-red-600">{formatTL((data.total || 0) as number)}</span>
          </div>
          {(() => {
            const byCategory = data.byCategory as Record<string, number> | undefined;
            if (!byCategory || Object.keys(byCategory).length === 0) return null;
            return (
              <div className="rounded-lg border border-border p-4 mb-4">
                <h3 className="font-semibold mb-3">Kategori Dağılımı</h3>
                <div className="space-y-2">
                  {Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([cat, amount]) => {
                    const catLabel = EXPENSE_CATEGORIES.find((c) => c.value === cat)?.label || cat;
                    return (
                      <div key={cat} className="flex items-center justify-between text-sm">
                        <span>{catLabel}</span>
                        <span className="font-medium text-red-600">{formatTL(amount)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Araç Kullanım */}
      {!loading && tab === "arac-kullanim" && data && (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Plaka</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Araç</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Durum</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Toplam Kiralama</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Aktif Kiralama</th>
            </tr></thead>
            <tbody>
              {((data.vehicles || []) as Array<{ id: string; plaka: string; marka: string; model: string; durum: string; toplamKiralama: number; aktifKiralama: number }>).map((v) => (
                <tr key={v.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono font-medium">{v.plaka}</td>
                  <td className="px-4 py-3">{v.marka} {v.model}</td>
                  <td className="px-4 py-3 capitalize">{v.durum}</td>
                  <td className="px-4 py-3 text-right">{v.toplamKiralama}</td>
                  <td className="px-4 py-3 text-right">{v.aktifKiralama}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
