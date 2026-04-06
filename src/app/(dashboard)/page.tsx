"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatTL, formatDate } from "@/lib/format";
import { Car, Users, FileText, Wallet, AlertTriangle, Wrench, Clock, TrendingUp, X, ChevronRight, CreditCard } from "lucide-react";

type VehicleItem = { id: string; plaka: string; marka: string; model: string; sigortaBitis?: string; muayeneBitis?: string };
type ContractItem = {
  id: string; sozlesmeNo: string; bitisTarihi: string;
  vehicle: { id: string; plaka: string; marka: string; model: string };
  customer: { ad: string | null; soyad: string | null; firmaAdi: string | null; tip: string };
};
type MaintenanceItem = {
  id: string; tip: string; aciklama: string; baslangic: string;
  vehicle: { id: string; plaka: string; marka: string; model: string };
};
type HgsItem = {
  id: string; gecisNoktasi: string; gecisTarihi: string; tutar: number; cezaTutari: number;
  vehicle: { id: string; plaka: string; marka: string; model: string };
};

type DashboardData = {
  toplamArac: number;
  musait: number;
  kirada: number;
  bakimda: number;
  hasarli: number;
  dolulukOrani: number;
  aktifSozlesme: number;
  sigortaSuresiDolan: number;
  muayeneSuresiDolan: number;
  bugunIade: number;
  gecikenlIade: number;
  devamEdenBakim: number;
  odenmemisHgs: number;
  sigortaDetay: VehicleItem[];
  muayeneDetay: VehicleItem[];
  bugunIadeDetay: ContractItem[];
  gecikenIadeDetay: ContractItem[];
  bakimDetay: MaintenanceItem[];
  hgsDetay: HgsItem[];
};

type FinansSummary = {
  aylikGelir: number;
  aylikGider: number;
  aylikKar: number;
};

type AlertDef = {
  label: string;
  icon: typeof AlertTriangle;
  color: string;
  detailType: "sigorta" | "muayene" | "bugunIade" | "gecikenIade" | "bakim" | "bakimDurum" | "hgs";
};

function AlertDetailModal({
  alert,
  data,
  onClose,
}: {
  alert: AlertDef;
  data: DashboardData;
  onClose: () => void;
}) {
  const renderContent = () => {
    switch (alert.detailType) {
      case "sigorta":
        return (
          <div className="space-y-2">
            {data.sigortaDetay.map((v) => (
              <Link key={v.id} href={`/araclar/${v.id}`} onClick={onClose}
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                <div>
                  <span className="font-mono font-semibold text-sm">{v.plaka}</span>
                  <span className="text-sm text-muted-foreground ml-2">{v.marka} {v.model}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded-md">
                    Bitiş: {formatDate(v.sigortaBitis!)}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>
            ))}
            {data.sigortaDetay.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Kayıt yok</p>}
          </div>
        );

      case "muayene":
        return (
          <div className="space-y-2">
            {data.muayeneDetay.map((v) => (
              <Link key={v.id} href={`/araclar/${v.id}`} onClick={onClose}
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                <div>
                  <span className="font-mono font-semibold text-sm">{v.plaka}</span>
                  <span className="text-sm text-muted-foreground ml-2">{v.marka} {v.model}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded-md">
                    Bitiş: {formatDate(v.muayeneBitis!)}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>
            ))}
            {data.muayeneDetay.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Kayıt yok</p>}
          </div>
        );

      case "bugunIade":
        return (
          <div className="space-y-2">
            {data.bugunIadeDetay.map((c) => {
              const name = c.customer.tip === "kurumsal" ? c.customer.firmaAdi : `${c.customer.ad} ${c.customer.soyad}`;
              return (
                <Link key={c.id} href={`/sozlesmeler/${c.id}`} onClick={onClose}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                  <div>
                    <div className="font-mono font-semibold text-sm">{c.vehicle.plaka} <span className="text-muted-foreground font-normal">- {c.vehicle.marka} {c.vehicle.model}</span></div>
                    <div className="text-xs text-muted-foreground mt-0.5">Müşteri: {name} &middot; {c.sozlesmeNo}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              );
            })}
            {data.bugunIadeDetay.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Kayıt yok</p>}
          </div>
        );

      case "gecikenIade":
        return (
          <div className="space-y-2">
            {data.gecikenIadeDetay.map((c) => {
              const name = c.customer.tip === "kurumsal" ? c.customer.firmaAdi : `${c.customer.ad} ${c.customer.soyad}`;
              const gecikmeGun = Math.floor((Date.now() - new Date(c.bitisTarihi).getTime()) / 86400000);
              return (
                <Link key={c.id} href={`/sozlesmeler/${c.id}`} onClick={onClose}
                  className="flex items-center justify-between p-3 rounded-lg border border-red-200 bg-red-50/50 hover:bg-red-50 transition-colors">
                  <div>
                    <div className="font-mono font-semibold text-sm">{c.vehicle.plaka} <span className="text-muted-foreground font-normal">- {c.vehicle.marka} {c.vehicle.model}</span></div>
                    <div className="text-xs text-muted-foreground mt-0.5">Müşteri: {name} &middot; {c.sozlesmeNo}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-md font-medium">
                      {gecikmeGun} gün gecikme
                    </span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              );
            })}
            {data.gecikenIadeDetay.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Kayıt yok</p>}
          </div>
        );

      case "bakim":
      case "bakimDurum":
        return (
          <div className="space-y-2">
            {data.bakimDetay.map((m) => (
              <Link key={m.id} href={`/araclar/${m.vehicle.id}`} onClick={onClose}
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                <div>
                  <div className="font-mono font-semibold text-sm">{m.vehicle.plaka} <span className="text-muted-foreground font-normal">- {m.vehicle.marka} {m.vehicle.model}</span></div>
                  <div className="text-xs text-muted-foreground mt-0.5">{m.aciklama} &middot; Başlangıç: {formatDate(m.baslangic)}</div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
            {data.bakimDetay.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Kayıt yok</p>}
          </div>
        );

      case "hgs":
        return (
          <div className="space-y-2">
            {data.hgsDetay.map((h) => (
              <Link key={h.id} href={`/araclar/${h.vehicle.id}`} onClick={onClose}
                className="flex items-center justify-between p-3 rounded-lg border border-red-200 bg-red-50/50 hover:bg-red-50 transition-colors">
                <div>
                  <div className="font-mono font-semibold text-sm">{h.vehicle.plaka} <span className="text-muted-foreground font-normal">- {h.vehicle.marka} {h.vehicle.model}</span></div>
                  <div className="text-xs text-muted-foreground mt-0.5">{h.gecisNoktasi} &middot; {formatDate(h.gecisTarihi)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-md font-medium">
                    {formatTL(h.tutar + h.cezaTutari)}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>
            ))}
            {data.hgsDetay.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Kayıt yok</p>}
          </div>
        );
    }
  };

  const titles: Record<string, string> = {
    sigorta: "Sigortası Dolacak Araçlar",
    muayene: "Muayenesi Dolacak Araçlar",
    bugunIade: "Bugün İade Edilecek Araçlar",
    gecikenIade: "Geciken İadeler",
    bakim: "Bakımdaki Araçlar",
    bakimDurum: "Bakımdaki Araçlar",
    hgs: "HGS Cezası Bulunan Araçlar",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl border border-border w-full max-w-xl mx-4 max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <h3 className="font-semibold text-lg">{titles[alert.detailType]}</h3>
          <button onClick={onClose} className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 py-4 overflow-y-auto">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [finans, setFinans] = useState<FinansSummary | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<AlertDef | null>(null);

  useEffect(() => {
    fetch("/api/uyarilar").then((r) => r.json()).then(setData);
    fetch("/api/finans/ozet").then((r) => r.json()).then(setFinans);
  }, []);

  if (!data) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Anasayfa</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-border p-6"><div className="h-12 w-24 animate-pulse rounded bg-muted" /></div>
          ))}
        </div>
      </div>
    );
  }

  const kpiCards = [
    { label: "Toplam Araç", value: data.toplamArac, icon: Car, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Kirada", value: data.kirada, icon: FileText, color: "text-green-600", bg: "bg-green-50" },
    { label: "Müsait", value: data.musait, icon: Car, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Doluluk Oranı", value: `%${data.dolulukOrani}`, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Aktif Sözleşme", value: data.aktifSozlesme, icon: FileText, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Bu Ay Gelir", value: finans ? formatTL(finans.aylikGelir) : "-", icon: Wallet, color: "text-green-600", bg: "bg-green-50" },
    { label: "Bu Ay Gider", value: finans ? formatTL(finans.aylikGider) : "-", icon: Wallet, color: "text-red-600", bg: "bg-red-50" },
    { label: "Bu Ay Kâr", value: finans ? formatTL(finans.aylikKar) : "-", icon: TrendingUp, color: finans && finans.aylikKar >= 0 ? "text-green-600" : "text-red-600", bg: finans && finans.aylikKar >= 0 ? "bg-green-50" : "bg-red-50" },
  ];

  const alerts: AlertDef[] = ([
    data.gecikenlIade > 0 && { label: `${data.gecikenlIade} geciken iade`, icon: AlertTriangle, color: "text-red-600 bg-red-50 border-red-200", detailType: "gecikenIade" as const },
    data.bugunIade > 0 && { label: `${data.bugunIade} araç bugün iade edilecek`, icon: Clock, color: "text-orange-600 bg-orange-50 border-orange-200", detailType: "bugunIade" as const },
    data.sigortaSuresiDolan > 0 && { label: `${data.sigortaSuresiDolan} aracın sigortası 30 gün içinde dolacak`, icon: AlertTriangle, color: "text-yellow-600 bg-yellow-50 border-yellow-200", detailType: "sigorta" as const },
    data.muayeneSuresiDolan > 0 && { label: `${data.muayeneSuresiDolan} aracın muayenesi 30 gün içinde dolacak`, icon: AlertTriangle, color: "text-yellow-600 bg-yellow-50 border-yellow-200", detailType: "muayene" as const },
    data.devamEdenBakim > 0 && { label: `${data.devamEdenBakim} araç bakımda`, icon: Wrench, color: "text-blue-600 bg-blue-50 border-blue-200", detailType: "bakim" as const },
    data.odenmemisHgs > 0 && { label: `${data.odenmemisHgs} ödenmemiş HGS cezası`, icon: CreditCard, color: "text-red-600 bg-red-50 border-red-200", detailType: "hgs" as const },
  ] as (AlertDef | false)[]).filter(Boolean) as AlertDef[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Anasayfa</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div key={card.label} className="rounded-lg border border-border p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{card.label}</span>
              <div className={`rounded-lg p-2 ${card.bg}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </div>
            <div className={`text-2xl font-bold ${card.color}`}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Uyarılar</h2>
          {alerts.map((alert, i) => (
            <button
              key={i}
              onClick={() => setSelectedAlert(alert)}
              className={`flex items-center justify-between w-full rounded-lg border p-3 ${alert.color} hover:opacity-80 transition-opacity cursor-pointer text-left`}
            >
              <div className="flex items-center gap-3">
                <alert.icon className="h-5 w-5 shrink-0" />
                <span className="text-sm font-medium">{alert.label}</span>
              </div>
              <div className="flex items-center gap-1 text-xs opacity-70">
                <span>Detayları gör</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Alert Detail Modal */}
      {selectedAlert && data && (
        <AlertDetailModal alert={selectedAlert} data={data} onClose={() => setSelectedAlert(null)} />
      )}

      {/* Araç Durum Dağılımı */}
      <div className="rounded-lg border border-border p-6">
        <h2 className="text-lg font-semibold mb-4">Araç Durum Dağılımı</h2>
        <div className="flex gap-2 h-8 rounded-full overflow-hidden">
          {[
            { key: "musait", count: data.musait, color: "bg-green-500", label: "Müsait" },
            { key: "kirada", count: data.kirada, color: "bg-blue-500", label: "Kirada" },
            { key: "bakimda", count: data.bakimda, color: "bg-yellow-500", label: "Bakımda" },
            { key: "hasarli", count: data.hasarli, color: "bg-red-500", label: "Hasarlı" },
          ].filter((s) => s.count > 0).map((s) => (
            <div key={s.key} className={`${s.color} relative group`} style={{ width: `${(s.count / data.toplamArac) * 100}%` }}>
              <div className="absolute inset-0 flex items-center justify-center text-white text-xs font-medium">
                {s.count > data.toplamArac * 0.08 ? `${s.label} (${s.count})` : ""}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-4 mt-3 text-sm">
          {[
            { label: "Müsait", count: data.musait, color: "bg-green-500" },
            { label: "Kirada", count: data.kirada, color: "bg-blue-500" },
            { label: "Bakımda", count: data.bakimda, color: "bg-yellow-500" },
            { label: "Hasarlı", count: data.hasarli, color: "bg-red-500" },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-1.5">
              <div className={`h-3 w-3 rounded-full ${s.color}`} />
              <span className="text-muted-foreground">{s.label}: {s.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
