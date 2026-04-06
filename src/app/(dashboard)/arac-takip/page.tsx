"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { StatusBadge } from "@/components/shared/status-badge";
import { VEHICLE_STATUS } from "@/lib/constants";
import { MapPin, Navigation, Clock, Power, Search } from "lucide-react";
import VehicleMap from "@/components/shared/dynamic-map";

type VehicleTrack = {
  id: string;
  plaka: string;
  marka: string;
  model: string;
  durum: string;
  sonKonum: {
    id: string; enlem: number; boylam: number; hiz: number; yon: number;
    adres: string | null; motor: boolean; kayitZamani: string;
  } | null;
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Az önce";
  if (mins < 60) return `${mins} dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} saat önce`;
  return `${Math.floor(hours / 24)} gün önce`;
}

function yonText(yon: number): string {
  const dirs = ["K", "KD", "D", "GD", "G", "GB", "B", "KB"];
  return dirs[Math.round(yon / 45) % 8];
}

export default function AracTakipPage() {
  const [vehicles, setVehicles] = useState<VehicleTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDurum, setFilterDurum] = useState<string>("all");

  useEffect(() => {
    fetch("/api/arac-takip")
      .then((r) => r.json())
      .then((d) => { setVehicles(d); setLoading(false); });
  }, []);

  const filtered = vehicles.filter((v) => {
    const matchSearch = !search || v.plaka.toLowerCase().includes(search.toLowerCase()) ||
      `${v.marka} ${v.model}`.toLowerCase().includes(search.toLowerCase());
    const matchDurum = filterDurum === "all" || v.durum === filterDurum;
    return matchSearch && matchDurum;
  });

  const withLocation = filtered.filter((v) => v.sonKonum);
  const withoutLocation = filtered.filter((v) => !v.sonKonum);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  return (
    <div>
      <PageHeader title="Araç Takip" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Araç Takip" }]} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Toplam Araç", value: vehicles.length, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Konum Bilgisi Var", value: withLocation.length, color: "text-green-600", bg: "bg-green-50" },
          { label: "Motor Açık", value: vehicles.filter((v) => v.sonKonum?.motor).length, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Hareket Halinde", value: vehicles.filter((v) => v.sonKonum && v.sonKonum.hiz > 0).length, color: "text-orange-600", bg: "bg-orange-50" },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-border p-4">
            <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Harita */}
      {withLocation.length > 0 && (
        <div className="mb-6">
          <VehicleMap
            height="450px"
            markers={withLocation.map((v) => ({
              id: v.id,
              enlem: v.sonKonum!.enlem,
              boylam: v.sonKonum!.boylam,
              label: `${v.plaka} - ${v.marka} ${v.model}`,
              popup: [
                v.sonKonum!.adres || `${v.sonKonum!.enlem.toFixed(4)}, ${v.sonKonum!.boylam.toFixed(4)}`,
                `Hız: ${v.sonKonum!.hiz.toFixed(0)} km/s | Motor: ${v.sonKonum!.motor ? "Açık" : "Kapalı"}`,
                `<em>${timeAgo(v.sonKonum!.kayitZamani)}</em>`,
              ].join("<br/>"),
              color: v.sonKonum!.motor ? (v.sonKonum!.hiz > 0 ? "green" : "blue") : "gray",
              isMain: false,
            }))}
          />
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Plaka veya araç ara..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
        </div>
        <select value={filterDurum} onChange={(e) => setFilterDurum(e.target.value)}
          className="px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20">
          <option value="all">Tüm Durumlar</option>
          <option value="musait">Müsait</option>
          <option value="kirada">Kirada</option>
          <option value="bakimda">Bakımda</option>
          <option value="hasarli">Hasarlı</option>
        </select>
      </div>

      <div className="space-y-3">
        {withLocation.map((v) => {
          const loc = v.sonKonum!;
          const st = VEHICLE_STATUS[v.durum as keyof typeof VEHICLE_STATUS];
          return (
            <Link key={v.id} href={`/araclar/${v.id}`}
              className="flex items-center gap-4 rounded-lg border border-border p-4 hover:bg-muted/30 transition-colors">
              <div className={`flex h-12 w-12 items-center justify-center rounded-full ${loc.motor ? "bg-green-100" : "bg-gray-100"}`}>
                <MapPin className={`h-6 w-6 ${loc.motor ? "text-green-600" : "text-gray-400"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-bold text-sm">{v.plaka}</span>
                  <span className="text-sm text-muted-foreground">{v.marka} {v.model}</span>
                  {st && <StatusBadge label={st.label} className={st.color} />}
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {loc.adres && <span className="flex items-center gap-1 truncate max-w-[300px]"><MapPin className="h-3 w-3 shrink-0" /> {loc.adres}</span>}
                  <span className="flex items-center gap-1"><Navigation className="h-3 w-3" /> {loc.hiz.toFixed(0)} km/s {yonText(loc.yon)}</span>
                  <span className="flex items-center gap-1"><Power className="h-3 w-3" /> {loc.motor ? "Motor Açık" : "Motor Kapalı"}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" />{timeAgo(loc.kayitZamani)}</div>
                <div className="text-[10px] text-muted-foreground/60 mt-0.5">{loc.enlem.toFixed(4)}, {loc.boylam.toFixed(4)}</div>
              </div>
            </Link>
          );
        })}

        {withoutLocation.length > 0 && (
          <>
            <div className="text-sm font-medium text-muted-foreground pt-4 pb-1">Konum Bilgisi Olmayan Araçlar ({withoutLocation.length})</div>
            {withoutLocation.map((v) => {
              const st = VEHICLE_STATUS[v.durum as keyof typeof VEHICLE_STATUS];
              return (
                <Link key={v.id} href={`/araclar/${v.id}`}
                  className="flex items-center gap-4 rounded-lg border border-dashed border-border p-4 hover:bg-muted/30 transition-colors opacity-60">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-50">
                    <MapPin className="h-6 w-6 text-gray-300" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm">{v.plaka}</span>
                      <span className="text-sm text-muted-foreground">{v.marka} {v.model}</span>
                      {st && <StatusBadge label={st.label} className={st.color} />}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">Konum bilgisi yok</div>
                  </div>
                </Link>
              );
            })}
          </>
        )}
        {filtered.length === 0 && <div className="text-center py-12 text-muted-foreground">Araç bulunamadı</div>}
      </div>
    </div>
  );
}
