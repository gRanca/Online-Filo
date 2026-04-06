"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate, formatKm } from "@/lib/format";
import { AlertTriangle, CheckCircle, CircleDot } from "lucide-react";

type Vehicle = {
  id: string;
  plaka: string;
  marka: string;
  model: string;
  modelYili: number;
  km: number;
  lastikTipi: string | null;
  lastikDegisimTarihi: string | null;
  lastikKm: number | null;
};

type TireData = {
  currentSeason: string;
  seasonLabel: string;
  totalVehicles: number;
  needsChange: Vehicle[];
  alreadyChanged: Vehicle[];
  needsNewTires: Vehicle[];
  needsChangeCount: number;
  alreadyChangedCount: number;
  needsNewTiresCount: number;
};

const TIRE_TYPES = [
  { value: "kis", label: "Kış Lastiği" },
  { value: "yaz", label: "Yaz Lastiği" },
  { value: "dort_mevsim", label: "4 Mevsim" },
];

function tireLabel(tip: string | null): string {
  if (!tip) return "Belirtilmemiş";
  return TIRE_TYPES.find((t) => t.value === tip)?.label || tip;
}

export default function TireChangePage() {
  const [data, setData] = useState<TireData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchData = () => {
    setLoading(true);
    fetch("/api/lastik-degisim")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  };

  useEffect(() => { fetchData(); }, []);

  async function markChanged(vehicleId: string, lastikTipi: string) {
    setUpdating(vehicleId);
    await fetch("/api/lastik-degisim", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vehicleId, lastikTipi }),
    });
    setUpdating(null);
    fetchData();
  }

  if (loading || !data) {
    return (
      <div>
        <PageHeader title="Lastik Değişim Takibi" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Lastik Değişim" }]} />
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="rounded-lg border border-border p-6"><div className="h-12 w-32 animate-pulse rounded bg-muted" /></div>)}
        </div>
      </div>
    );
  }

  const seasonColor = data.currentSeason === "kis" ? "bg-blue-500" : "bg-orange-500";

  return (
    <div>
      <PageHeader title="Lastik Değişim Takibi" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Lastik Değişim" }]} />

      {/* Season Banner */}
      <div className={`${seasonColor} text-white rounded-lg p-4 mb-6 flex items-center gap-3`}>
        <CircleDot className="h-6 w-6" />
        <div>
          <div className="font-bold text-lg">Şu an {data.seasonLabel} Lastiği Sezonu</div>
          <div className="text-sm text-white/80">
            {data.currentSeason === "kis"
              ? "Kasım - Mart arası kış lastiği zorunludur."
              : "Nisan - Ekim arası yaz lastiği kullanılmalıdır."}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="rounded-lg border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <span className="text-sm font-medium text-red-800">Değişim Gerekli</span>
          </div>
          <div className="text-3xl font-bold text-red-600">{data.needsChangeCount}</div>
          <div className="text-xs text-red-600/70 mt-1">araç {data.seasonLabel.toLowerCase()} lastiğine geçmeli</div>
        </div>
        <div className="rounded-lg border border-green-200 bg-green-50 p-5">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span className="text-sm font-medium text-green-800">Uygun Lastik</span>
          </div>
          <div className="text-3xl font-bold text-green-600">{data.alreadyChangedCount}</div>
          <div className="text-xs text-green-600/70 mt-1">araç doğru lastikle donatılmış</div>
        </div>
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-5">
          <div className="flex items-center gap-2 mb-2">
            <CircleDot className="h-5 w-5 text-orange-600" />
            <span className="text-sm font-medium text-orange-800">Lastik Yıpranmış</span>
          </div>
          <div className="text-3xl font-bold text-orange-600">{data.needsNewTiresCount}</div>
          <div className="text-xs text-orange-600/70 mt-1">araçta son değişimden bu yana 40.000+ km</div>
        </div>
      </div>

      {/* Needs Change Table */}
      {data.needsChange.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Lastik Değişimi Gereken Araçlar
          </h2>
          <div className="overflow-hidden rounded-lg border border-red-200">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-red-50">
                <th className="px-4 py-3 text-left font-medium text-red-800">Plaka</th>
                <th className="px-4 py-3 text-left font-medium text-red-800">Araç</th>
                <th className="px-4 py-3 text-left font-medium text-red-800">Km</th>
                <th className="px-4 py-3 text-left font-medium text-red-800">Mevcut Lastik</th>
                <th className="px-4 py-3 text-left font-medium text-red-800">Son Değişim</th>
                <th className="px-4 py-3 text-right font-medium text-red-800">İşlem</th>
              </tr></thead>
              <tbody>
                {data.needsChange.map((v) => (
                  <tr key={v.id} className="border-b last:border-0 hover:bg-red-50/50">
                    <td className="px-4 py-3 font-mono font-bold">{v.plaka}</td>
                    <td className="px-4 py-3">{v.marka} {v.model} ({v.modelYili})</td>
                    <td className="px-4 py-3">{formatKm(v.km)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={tireLabel(v.lastikTipi)}
                        className={v.lastikTipi === "kis" ? "bg-blue-100 text-blue-800" : v.lastikTipi === "yaz" ? "bg-orange-100 text-orange-800" : "bg-gray-100 text-gray-800"}
                      />
                    </td>
                    <td className="px-4 py-3">{v.lastikDegisimTarihi ? formatDate(v.lastikDegisimTarihi) : "-"}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => markChanged(v.id, data.currentSeason)}
                        disabled={updating === v.id}
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary/90 disabled:opacity-50 transition-colors"
                      >
                        {updating === v.id ? "..." : `${data.seasonLabel} Lastiği Takıldı`}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Worn Tires */}
      {data.needsNewTires.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <CircleDot className="h-5 w-5 text-orange-500" />
            Lastik Yenileme Gereken Araçlar (40.000+ km)
          </h2>
          <div className="overflow-hidden rounded-lg border border-orange-200">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-orange-50">
                <th className="px-4 py-3 text-left font-medium text-orange-800">Plaka</th>
                <th className="px-4 py-3 text-left font-medium text-orange-800">Araç</th>
                <th className="px-4 py-3 text-left font-medium text-orange-800">Güncel Km</th>
                <th className="px-4 py-3 text-left font-medium text-orange-800">Değişim Km</th>
                <th className="px-4 py-3 text-left font-medium text-orange-800">Fark</th>
              </tr></thead>
              <tbody>
                {data.needsNewTires.map((v) => (
                  <tr key={v.id} className="border-b last:border-0 hover:bg-orange-50/50">
                    <td className="px-4 py-3 font-mono font-bold">{v.plaka}</td>
                    <td className="px-4 py-3">{v.marka} {v.model}</td>
                    <td className="px-4 py-3">{formatKm(v.km)}</td>
                    <td className="px-4 py-3">{v.lastikKm ? formatKm(v.lastikKm) : "-"}</td>
                    <td className="px-4 py-3 font-bold text-orange-600">{v.lastikKm ? formatKm(v.km - v.lastikKm) : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Already OK */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-green-500" />
          Uygun Lastikli Araçlar
        </h2>
        <div className="overflow-hidden rounded-lg border border-green-200">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-green-50">
              <th className="px-4 py-3 text-left font-medium text-green-800">Plaka</th>
              <th className="px-4 py-3 text-left font-medium text-green-800">Araç</th>
              <th className="px-4 py-3 text-left font-medium text-green-800">Lastik Tipi</th>
              <th className="px-4 py-3 text-left font-medium text-green-800">Son Değişim</th>
            </tr></thead>
            <tbody>
              {data.alreadyChanged.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Henüz uygun lastikli araç yok</td></tr>
              ) : data.alreadyChanged.map((v) => (
                <tr key={v.id} className="border-b last:border-0 hover:bg-green-50/50">
                  <td className="px-4 py-3 font-mono font-bold">{v.plaka}</td>
                  <td className="px-4 py-3">{v.marka} {v.model}</td>
                  <td className="px-4 py-3"><StatusBadge label={tireLabel(v.lastikTipi)} className="bg-green-100 text-green-800" /></td>
                  <td className="px-4 py-3">{v.lastikDegisimTarihi ? formatDate(v.lastikDegisimTarihi) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
