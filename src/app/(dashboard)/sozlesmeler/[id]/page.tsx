"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { CONTRACT_STATUS, PAYMENT_METHODS } from "@/lib/constants";
import { formatTL, formatKm, formatDate } from "@/lib/format";
import { RotateCcw } from "lucide-react";
import { StatusLegend } from "@/components/shared/status-legend";
import { useSession } from "next-auth/react";

type ContractDetail = {
  id: string;
  sozlesmeNo: string;
  tip: string;
  durum: string;
  baslangicTarihi: string;
  bitisTarihi: string;
  iadeTarihi: string | null;
  teslimKm: number;
  iadeKm: number | null;
  gunlukFiyat: number;
  toplamTutar: number;
  depozito: number;
  indirim: number;
  teslimNotu: string | null;
  iadeNotu: string | null;
  ekSurucu: string | null;
  notes: string | null;
  vehicle: { id: string; plaka: string; marka: string; model: string; modelYili: number };
  customer: { id: string; tip: string; ad: string | null; soyad: string | null; firmaAdi: string | null; telefon: string };
  payments: Array<{ id: string; tip: string; tutar: number; odemeYontemi: string; odemeTarihi: string; aciklama: string | null }>;
  damages: Array<{ id: string; aciklama: string; tarih: string; siddet: string; maliyet: number; durum: string }>;
};

export default function ContractDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const [contract, setContract] = useState<ContractDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/sozlesmeler/${id}`)
      .then((r) => r.json())
      .then((d) => { setContract(d); setLoading(false); });
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  if (!contract) return <div className="text-center py-20 text-muted-foreground">Sözleşme bulunamadı</div>;

  const st = CONTRACT_STATUS[contract.durum as keyof typeof CONTRACT_STATUS];
  const customerName = contract.customer.tip === "kurumsal" ? contract.customer.firmaAdi : `${contract.customer.ad} ${contract.customer.soyad}`;
  const totalPaid = contract.payments.reduce((s, p) => s + p.tutar, 0);

  return (
    <div>
      <PageHeader title={contract.sozlesmeNo} breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Sözleşmeler", href: "/sozlesmeler" }, { label: contract.sozlesmeNo }]}>
        {contract.durum === "aktif" && (role === "admin" || role === "manager") && (
          <Link href={`/sozlesmeler/${contract.id}/iade`} className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 transition-colors">
            <RotateCcw className="h-4 w-4" /> İade Al
          </Link>
        )}
      </PageHeader>

      {/* Quick Info */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="rounded-lg border border-border p-4"><div className="text-xs text-muted-foreground mb-1">Durum</div>{st && <StatusBadge label={st.label} className={st.color} />}</div>
        <div className="rounded-lg border border-border p-4"><div className="text-xs text-muted-foreground mb-1">Toplam Tutar</div><div className="font-bold text-lg">{formatTL(contract.toplamTutar)}</div></div>
        <div className="rounded-lg border border-border p-4"><div className="text-xs text-muted-foreground mb-1">Ödenen</div><div className="font-bold text-lg text-green-600">{formatTL(totalPaid)}</div></div>
        <div className="rounded-lg border border-border p-4"><div className="text-xs text-muted-foreground mb-1">Kalan</div><div className="font-bold text-lg text-red-600">{formatTL(contract.toplamTutar - totalPaid)}</div></div>
        <div className="rounded-lg border border-border p-4"><div className="text-xs text-muted-foreground mb-1">Depozito</div><div className="font-bold">{formatTL(contract.depozito)}</div></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Arac & Musteri */}
        <div className="rounded-lg border border-border p-6 space-y-3">
          <h3 className="font-semibold mb-3">Araç Bilgileri</h3>
          {[
            ["Plaka", contract.vehicle.plaka],
            ["Araç", `${contract.vehicle.marka} ${contract.vehicle.model} (${contract.vehicle.modelYili})`],
            ["Teslim Km", formatKm(contract.teslimKm)],
            ["İade Km", contract.iadeKm ? formatKm(contract.iadeKm) : "-"],
          ].map(([l, v]) => (
            <div key={l as string} className="flex justify-between text-sm"><span className="text-muted-foreground">{l}</span><span className="font-medium">{v}</span></div>
          ))}
          <Link href={`/araclar/${contract.vehicle.id}`} className="text-primary hover:underline text-sm">Araca Git →</Link>
        </div>
        <div className="rounded-lg border border-border p-6 space-y-3">
          <h3 className="font-semibold mb-3">Müşteri Bilgileri</h3>
          {[
            ["Ad", customerName],
            ["Telefon", contract.customer.telefon],
          ].map(([l, v]) => (
            <div key={l as string} className="flex justify-between text-sm"><span className="text-muted-foreground">{l}</span><span className="font-medium">{v}</span></div>
          ))}
          <Link href={`/musteriler/${contract.customer.id}`} className="text-primary hover:underline text-sm">Müşteriye Git →</Link>
        </div>
      </div>

      {/* Kiralama Detay */}
      <div className="rounded-lg border border-border p-6 space-y-3 mb-6">
        <h3 className="font-semibold mb-3">Kiralama Detayları</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {[
            ["Tip", contract.tip], ["Başlangıç", formatDate(contract.baslangicTarihi)],
            ["Bitiş", formatDate(contract.bitisTarihi)], ["İade Tarihi", formatDate(contract.iadeTarihi)],
            ["Günlük Fiyat", formatTL(contract.gunlukFiyat)], ["İndirim", formatTL(contract.indirim)],
            ["Ek Sürücü", contract.ekSurucu || "-"], ["Teslim Notu", contract.teslimNotu || "-"],
          ].map(([l, v]) => (
            <div key={l as string}><span className="text-muted-foreground block">{l}</span><span className="font-medium">{v}</span></div>
          ))}
        </div>
      </div>

      {/* Odemeler */}
      <div className="rounded-lg border border-border p-6 mb-6">
        <h3 className="font-semibold mb-3">Ödemeler ({contract.payments.length})</h3>
        {contract.payments.length > 0 ? (
          <table className="w-full text-sm">
            <thead><tr className="border-b"><th className="py-2 text-left text-muted-foreground">Tarih</th><th className="py-2 text-left text-muted-foreground">Tip</th><th className="py-2 text-left text-muted-foreground">Yöntem</th><th className="py-2 text-right text-muted-foreground">Tutar</th></tr></thead>
            <tbody>
              {contract.payments.map((p) => {
                const method = PAYMENT_METHODS.find((m) => m.value === p.odemeYontemi);
                return (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-2">{formatDate(p.odemeTarihi)}</td>
                    <td className="py-2 capitalize">{p.tip}</td>
                    <td className="py-2">{method?.label || p.odemeYontemi}</td>
                    <td className="py-2 text-right font-medium">{formatTL(p.tutar)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-muted-foreground">Henüz ödeme kaydı yok</p>
        )}
      </div>

      <StatusLegend groups={[
        { title: "Sözleşme Durumu", items: Object.values(CONTRACT_STATUS) },
      ]} />
    </div>
  );
}
