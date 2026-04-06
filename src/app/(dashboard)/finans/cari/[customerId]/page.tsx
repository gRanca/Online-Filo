"use client";

import { useEffect, useState, use } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { formatTL, formatDate } from "@/lib/format";
import { StatusLegend } from "@/components/shared/status-legend";

type CariEntry = { id: string; tip: string; tutar: number; tarih: string; aciklama: string | null };

export default function CariDetailPage({ params }: { params: Promise<{ customerId: string }> }) {
  const { customerId } = use(params);
  const [entries, setEntries] = useState<CariEntry[]>([]);
  const [summary, setSummary] = useState({ borc: 0, alacak: 0, bakiye: 0 });
  const [customerName, setCustomerName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/musteriler/${customerId}/cari`).then((r) => r.json()),
      fetch(`/api/musteriler/${customerId}`).then((r) => r.json()),
    ]).then(([cari, customer]) => {
      setEntries(cari.entries);
      setSummary({ borc: cari.borc, alacak: cari.alacak, bakiye: cari.bakiye });
      setCustomerName(customer.tip === "kurumsal" ? customer.firmaAdi : `${customer.ad} ${customer.soyad}`);
      setLoading(false);
    });
  }, [customerId]);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  return (
    <div>
      <PageHeader title={`${customerName} - Cari Ekstre`} breadcrumbs={[{ label: "Finans", href: "/finans" }, { label: "Cari Hesaplar", href: "/finans/cari" }, { label: customerName }]} />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="rounded-lg border border-border p-4"><div className="text-xs text-muted-foreground mb-1">Toplam Borç</div><div className="text-xl font-bold text-red-600">{formatTL(summary.borc)}</div></div>
        <div className="rounded-lg border border-border p-4"><div className="text-xs text-muted-foreground mb-1">Toplam Alacak</div><div className="text-xl font-bold text-green-600">{formatTL(summary.alacak)}</div></div>
        <div className="rounded-lg border border-border p-4"><div className="text-xs text-muted-foreground mb-1">Bakiye</div><div className={`text-xl font-bold ${summary.bakiye >= 0 ? "text-green-600" : "text-red-600"}`}>{formatTL(summary.bakiye)}</div></div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tarih</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tip</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Açıklama</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Tutar</th>
          </tr></thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id} className="border-b last:border-0 hover:bg-muted/30">
                <td className="px-4 py-3">{formatDate(e.tarih)}</td>
                <td className="px-4 py-3"><StatusBadge label={e.tip === "borc" ? "Borç" : "Alacak"} className={e.tip === "borc" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"} /></td>
                <td className="px-4 py-3">{e.aciklama || "-"}</td>
                <td className={`px-4 py-3 text-right font-medium ${e.tip === "borc" ? "text-red-600" : "text-green-600"}`}>{formatTL(e.tutar)}</td>
              </tr>
            ))}
            {entries.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Henüz cari hesap hareketi yok</td></tr>}
          </tbody>
        </table>
      </div>

      <StatusLegend groups={[
        {
          title: "Cari Hesap",
          items: [
            { label: "Borç", color: "bg-red-100 text-red-800", description: "Müşterinin firmaya olan borcu (kiralama bedeli)" },
            { label: "Alacak", color: "bg-green-100 text-green-800", description: "Müşteriden gelen ödeme, borç düşer" },
          ],
        },
      ]} />
    </div>
  );
}
