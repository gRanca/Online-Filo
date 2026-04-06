"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { CONTRACT_STATUS } from "@/lib/constants";
import { formatTL, formatDate } from "@/lib/format";
import { Pencil, Car } from "lucide-react";
import { StatusLegend } from "@/components/shared/status-legend";
import { useSession } from "next-auth/react";

type CustomerDetail = {
  id: string;
  tip: string;
  ad: string | null;
  soyad: string | null;
  firmaAdi: string | null;
  tcKimlik: string | null;
  vergiNo: string | null;
  vergiDairesi: string | null;
  yetkiliAd: string | null;
  telefon: string;
  telefon2: string | null;
  email: string | null;
  adres: string | null;
  il: string | null;
  ilce: string | null;
  notes: string | null;
  contracts: Array<{
    id: string;
    sozlesmeNo: string;
    durum: string;
    baslangicTarihi: string;
    bitisTarihi: string;
    toplamTutar: number;
    vehicle: { id: string; plaka: string; marka: string; model: string };
  }>;
  cariHesap: Array<{
    id: string;
    tip: string;
    tutar: number;
    tarih: string;
    aciklama: string | null;
  }>;
};

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"bilgi" | "sozlesmeler" | "cari">("bilgi");

  useEffect(() => {
    fetch(`/api/musteriler/${id}`)
      .then((r) => r.json())
      .then((d) => { setCustomer(d); setLoading(false); });
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  if (!customer) return <div className="text-center py-20 text-muted-foreground">Müşteri bulunamadı</div>;

  const name = customer.tip === "kurumsal" ? customer.firmaAdi : `${customer.ad} ${customer.soyad}`;

  return (
    <div>
      <PageHeader title={name || "Müşteri"} breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Müşteriler", href: "/musteriler" }, { label: name || "" }]}>
        {(role === "admin" || role === "manager") && (
          <Link href={`/musteriler/${customer.id}/duzenle`} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            <Pencil className="h-4 w-4" /> Düzenle
          </Link>
        )}
      </PageHeader>

      {/* Active Vehicles Banner */}
      {(() => {
        const aktifler = customer.contracts.filter((c) => c.durum === "aktif");
        if (aktifler.length === 0) return null;
        return (
          <div className="mb-6 rounded-lg border-2 border-green-200 bg-green-50 p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
              <Car className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <div className="text-xs text-green-600 font-medium">Mevcut Araç{aktifler.length > 1 ? "lar" : ""}</div>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {aktifler.map((c) => (
                  <Link key={c.id} href={`/araclar/${c.vehicle.id}`} className="text-sm font-semibold text-green-800 hover:underline">
                    {c.vehicle.plaka} - {c.vehicle.marka} {c.vehicle.model}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="rounded-lg border border-border p-4">
          <div className="text-xs text-muted-foreground mb-1">Tip</div>
          <StatusBadge label={customer.tip === "kurumsal" ? "Kurumsal" : "Bireysel"} className={customer.tip === "kurumsal" ? "bg-purple-100 text-purple-800" : "bg-blue-100 text-blue-800"} />
        </div>
        <div className="rounded-lg border border-border p-4">
          <div className="text-xs text-muted-foreground mb-1">Telefon</div>
          <div className="font-semibold">{customer.telefon}</div>
        </div>
        <div className="rounded-lg border border-border p-4">
          <div className="text-xs text-muted-foreground mb-1">Email</div>
          <div className="font-semibold text-sm">{customer.email || "-"}</div>
        </div>
        <div className="rounded-lg border border-border p-4">
          <div className="text-xs text-muted-foreground mb-1">Sözleşme Sayısı</div>
          <div className="font-semibold">{customer.contracts.length}</div>
        </div>
      </div>

      <div className="flex gap-1 border-b border-border mb-6">
        {([
          { key: "bilgi", label: "Detay Bilgiler" },
          { key: "sozlesmeler", label: `Sözleşmeler (${customer.contracts.length})` },
          { key: "cari", label: `Cari Hesap (${customer.cariHesap.length})` },
        ] as const).map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "bilgi" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-lg border border-border p-6 space-y-3">
            <h3 className="font-semibold mb-3">{customer.tip === "kurumsal" ? "Firma Bilgileri" : "Kişisel Bilgiler"}</h3>
            {customer.tip === "bireysel" ? (
              <>
                {[["TC Kimlik", customer.tcKimlik], ["Ad Soyad", `${customer.ad} ${customer.soyad}`]].map(([l, v]) => (
                  <div key={l as string} className="flex justify-between text-sm"><span className="text-muted-foreground">{l}</span><span className="font-medium">{v || "-"}</span></div>
                ))}
              </>
            ) : (
              <>
                {[["Firma", customer.firmaAdi], ["Vergi No", customer.vergiNo], ["Vergi Dairesi", customer.vergiDairesi], ["Yetkili", customer.yetkiliAd]].map(([l, v]) => (
                  <div key={l as string} className="flex justify-between text-sm"><span className="text-muted-foreground">{l}</span><span className="font-medium">{v || "-"}</span></div>
                ))}
              </>
            )}
          </div>
          <div className="rounded-lg border border-border p-6 space-y-3">
            <h3 className="font-semibold mb-3">İletişim</h3>
            {[["Telefon", customer.telefon], ["Telefon 2", customer.telefon2], ["Email", customer.email], ["İl/İlçe", `${customer.il || ""} ${customer.ilce || ""}`], ["Adres", customer.adres]].map(([l, v]) => (
              <div key={l as string} className="flex justify-between text-sm"><span className="text-muted-foreground">{l}</span><span className="font-medium text-right max-w-[60%]">{v || "-"}</span></div>
            ))}
          </div>
        </div>
      )}

      {tab === "sozlesmeler" && (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Sözleşme No</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Araç</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Başlangıç</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Bitiş</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tutar</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Durum</th>
            </tr></thead>
            <tbody>
              {customer.contracts.map((c) => {
                const cs = CONTRACT_STATUS[c.durum as keyof typeof CONTRACT_STATUS];
                return (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3"><Link href={`/sozlesmeler/${c.id}`} className="text-primary hover:underline">{c.sozlesmeNo}</Link></td>
                    <td className="px-4 py-3">{c.vehicle.plaka} - {c.vehicle.marka} {c.vehicle.model}</td>
                    <td className="px-4 py-3">{formatDate(c.baslangicTarihi)}</td>
                    <td className="px-4 py-3">{formatDate(c.bitisTarihi)}</td>
                    <td className="px-4 py-3">{formatTL(c.toplamTutar)}</td>
                    <td className="px-4 py-3">{cs && <StatusBadge label={cs.label} className={cs.color} />}</td>
                  </tr>
                );
              })}
              {customer.contracts.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Henüz sözleşme yok</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === "cari" && (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tarih</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tip</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Açıklama</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Tutar</th>
            </tr></thead>
            <tbody>
              {customer.cariHesap.map((c) => (
                <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3">{formatDate(c.tarih)}</td>
                  <td className="px-4 py-3"><StatusBadge label={c.tip === "borc" ? "Borç" : "Alacak"} className={c.tip === "borc" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"} /></td>
                  <td className="px-4 py-3">{c.aciklama || "-"}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatTL(c.tutar)}</td>
                </tr>
              ))}
              {customer.cariHesap.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Henüz cari hesap hareketi yok</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <StatusLegend groups={[
        { title: "Sözleşme Durumu", items: Object.values(CONTRACT_STATUS) },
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
