"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { VEHICLE_STATUS, CONTRACT_STATUS, DAMAGE_STATUS } from "@/lib/constants";
import { formatTL, formatKm, formatDate } from "@/lib/format";
import { Pencil, FileText, Wrench, AlertTriangle, User, CreditCard, MapPin, Navigation, Power, Clock } from "lucide-react";
import { StatusLegend } from "@/components/shared/status-legend";
import { useSession } from "next-auth/react";
import VehicleMap from "@/components/shared/dynamic-map";

type VehicleDetail = {
  id: string;
  plaka: string;
  marka: string;
  model: string;
  modelYili: number;
  yakitTipi: string;
  vitesTipi: string;
  renk: string;
  sasiNo: string | null;
  motorNo: string | null;
  ruhsatNo: string | null;
  km: number;
  durum: string;
  grup: string | null;
  gunlukFiyat: number;
  sigortaBitis: string | null;
  muayeneBitis: string | null;
  kaskoVade: string | null;
  notes: string | null;
  contracts: Array<{
    id: string;
    sozlesmeNo: string;
    durum: string;
    baslangicTarihi: string;
    bitisTarihi: string;
    toplamTutar: number;
    customer: { id: string; ad: string | null; soyad: string | null; firmaAdi: string | null; tip: string };
  }>;
  maintenances: Array<{
    id: string;
    tip: string;
    aciklama: string;
    baslangic: string;
    durum: string;
    maliyet: number;
  }>;
  damages: Array<{
    id: string;
    aciklama: string;
    tarih: string;
    siddet: string;
    durum: string;
    maliyet: number;
  }>;
};

type HgsCeza = {
  id: string;
  gecisNoktasi: string;
  gecisTarihi: string;
  tutar: number;
  cezaTutari: number;
  durum: string;
  odemeTarihi: string | null;
  notes: string | null;
};

type LocationRecord = {
  id: string;
  enlem: number;
  boylam: number;
  hiz: number;
  yon: number;
  adres: string | null;
  motor: boolean;
  kayitZamani: string;
};

export default function VehicleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const [vehicle, setVehicle] = useState<VehicleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"bilgi" | "sozlesmeler" | "bakim" | "hasar" | "hgs" | "takip">("bilgi");
  const [hgsList, setHgsList] = useState<HgsCeza[]>([]);
  const [locations, setLocations] = useState<LocationRecord[]>([]);
  const [hgsLoading, setHgsLoading] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [hgsLoaded, setHgsLoaded] = useState(false);
  const [locLoaded, setLocLoaded] = useState(false);

  useEffect(() => {
    fetch(`/api/araclar/${id}`)
      .then((r) => r.json())
      .then((d) => { setVehicle(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (tab === "hgs" && !hgsLoaded && !hgsLoading) {
      setHgsLoading(true);
      fetch(`/api/hgs?vehicleId=${id}`)
        .then((r) => { if (!r.ok) throw new Error("API error"); return r.json(); })
        .then((d) => { setHgsList(Array.isArray(d) ? d : []); setHgsLoaded(true); })
        .catch(() => { setHgsList([]); setHgsLoaded(true); })
        .finally(() => setHgsLoading(false));
    }
    if (tab === "takip" && !locLoaded && !locLoading) {
      setLocLoading(true);
      fetch(`/api/arac-takip?vehicleId=${id}`)
        .then((r) => { if (!r.ok) throw new Error("API error"); return r.json(); })
        .then((d) => { setLocations(Array.isArray(d) ? d : []); setLocLoaded(true); })
        .catch(() => { setLocations([]); setLocLoaded(true); })
        .finally(() => setLocLoading(false));
    }
  }, [tab, id, hgsLoaded, hgsLoading, locLoaded, locLoading]);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  if (!vehicle) return <div className="text-center py-20 text-muted-foreground">Araç bulunamadı</div>;

  const st = VEHICLE_STATUS[vehicle.durum as keyof typeof VEHICLE_STATUS];

  const customerName = (c: VehicleDetail["contracts"][0]["customer"]) =>
    c.tip === "kurumsal" ? c.firmaAdi : `${c.ad} ${c.soyad}`;

  return (
    <div>
      <PageHeader
        title={`${vehicle.plaka} - ${vehicle.marka} ${vehicle.model}`}
        breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Araçlar", href: "/araclar" }, { label: vehicle.plaka }]}
      >
        {(role === "admin" || role === "manager") && (
          <Link href={`/araclar/${vehicle.id}/duzenle`} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            <Pencil className="h-4 w-4" /> Düzenle
          </Link>
        )}
      </PageHeader>

      {/* Active Customer Banner */}
      {(() => {
        const aktif = vehicle.contracts.find((c) => c.durum === "aktif");
        if (!aktif) return null;
        const cn = aktif.customer.tip === "kurumsal" ? aktif.customer.firmaAdi : `${aktif.customer.ad} ${aktif.customer.soyad}`;
        return (
          <div className="mb-6 rounded-lg border-2 border-blue-200 bg-blue-50 p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
              <User className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <div className="text-xs text-blue-600 font-medium">Mevcut Müşteri</div>
              <Link href={`/musteriler/${aktif.customer.id}`} className="text-sm font-semibold text-blue-800 hover:underline">{cn}</Link>
              <span className="text-xs text-blue-500 ml-2">Sözleşme: {aktif.sozlesmeNo}</span>
            </div>
          </div>
        );
      })()}

      {/* Status + Quick Info */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: "Durum", value: st ? <StatusBadge label={st.label} className={st.color} /> : vehicle.durum },
          { label: "Kilometre", value: formatKm(vehicle.km) },
          { label: "Günlük Fiyat", value: formatTL(vehicle.gunlukFiyat) },
          { label: "Yakıt / Vites", value: `${vehicle.yakitTipi} / ${vehicle.vitesTipi}` },
          { label: "Model Yılı", value: vehicle.modelYili },
        ].map((item, i) => (
          <div key={i} className="rounded-lg border border-border p-4">
            <div className="text-xs text-muted-foreground mb-1">{item.label}</div>
            <div className="font-semibold">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border mb-6 overflow-x-auto">
        {([
          { key: "bilgi" as const, label: "Detay Bilgiler" },
          { key: "sozlesmeler" as const, label: `Sözleşmeler (${vehicle.contracts.length})`, icon: FileText },
          { key: "bakim" as const, label: `Bakım (${vehicle.maintenances.length})`, icon: Wrench },
          { key: "hasar" as const, label: `Hasar (${vehicle.damages.length})`, icon: AlertTriangle },
          { key: "hgs" as const, label: "HGS", icon: CreditCard },
          { key: "takip" as const, label: "Araç Takip", icon: MapPin },
        ]).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "bilgi" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-lg border border-border p-6 space-y-3">
            <h3 className="font-semibold mb-3">Teknik Bilgiler</h3>
            {[
              ["Renk", vehicle.renk], ["Şasi No", vehicle.sasiNo], ["Motor No", vehicle.motorNo],
              ["Ruhsat No", vehicle.ruhsatNo], ["Grup", vehicle.grup],
            ].map(([label, val]) => (
              <div key={label as string} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium">{val || "-"}</span>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-border p-6 space-y-3">
            <h3 className="font-semibold mb-3">Belge Tarihleri</h3>
            {[
              ["Sigorta Bitiş", vehicle.sigortaBitis],
              ["Muayene Bitiş", vehicle.muayeneBitis],
              ["Kasko Vade", vehicle.kaskoVade],
            ].map(([label, val]) => (
              <div key={label as string} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium">{formatDate(val as string)}</span>
              </div>
            ))}
          </div>
          {vehicle.notes && (
            <div className="rounded-lg border border-border p-6 md:col-span-2">
              <h3 className="font-semibold mb-2">Notlar</h3>
              <p className="text-sm text-muted-foreground">{vehicle.notes}</p>
            </div>
          )}
        </div>
      )}

      {tab === "sozlesmeler" && (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Sözleşme No</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Müşteri</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Başlangıç</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Bitiş</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tutar</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Durum</th>
            </tr></thead>
            <tbody>
              {vehicle.contracts.map((c) => {
                const cs = CONTRACT_STATUS[c.durum as keyof typeof CONTRACT_STATUS];
                return (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3"><Link href={`/sozlesmeler/${c.id}`} className="text-primary hover:underline">{c.sozlesmeNo}</Link></td>
                    <td className="px-4 py-3">{customerName(c.customer)}</td>
                    <td className="px-4 py-3">{formatDate(c.baslangicTarihi)}</td>
                    <td className="px-4 py-3">{formatDate(c.bitisTarihi)}</td>
                    <td className="px-4 py-3">{formatTL(c.toplamTutar)}</td>
                    <td className="px-4 py-3">{cs ? <StatusBadge label={cs.label} className={cs.color} /> : c.durum}</td>
                  </tr>
                );
              })}
              {vehicle.contracts.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Henüz sözleşme yok</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "bakim" && (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tip</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Açıklama</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tarih</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Maliyet</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Durum</th>
            </tr></thead>
            <tbody>
              {vehicle.maintenances.map((m) => (
                <tr key={m.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3 capitalize">{m.tip}</td>
                  <td className="px-4 py-3">{m.aciklama}</td>
                  <td className="px-4 py-3">{formatDate(m.baslangic)}</td>
                  <td className="px-4 py-3">{formatTL(m.maliyet)}</td>
                  <td className="px-4 py-3">{m.durum === "tamamlandi" ? <StatusBadge label="Tamamlandı" className="bg-green-100 text-green-800" /> : <StatusBadge label="Devam" className="bg-yellow-100 text-yellow-800" />}</td>
                </tr>
              ))}
              {vehicle.maintenances.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Henüz bakım kaydı yok</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "hasar" && (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Açıklama</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tarih</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Şiddet</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Maliyet</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Durum</th>
            </tr></thead>
            <tbody>
              {vehicle.damages.map((d) => {
                const ds = DAMAGE_STATUS[d.durum as keyof typeof DAMAGE_STATUS];
                return (
                  <tr key={d.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3">{d.aciklama}</td>
                    <td className="px-4 py-3">{formatDate(d.tarih)}</td>
                    <td className="px-4 py-3 capitalize">{d.siddet}</td>
                    <td className="px-4 py-3">{formatTL(d.maliyet)}</td>
                    <td className="px-4 py-3">{ds ? <StatusBadge label={ds.label} className={ds.color} /> : d.durum}</td>
                  </tr>
                );
              })}
              {vehicle.damages.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Henüz hasar kaydı yok</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "hgs" && (
        <div>
          {hgsLoading ? (
            <div className="flex justify-center py-8"><LoadingSpinner /></div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead><tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Geçiş Noktası</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Geçiş Tarihi</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tutar</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ceza</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Toplam</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Durum</th>
                </tr></thead>
                <tbody>
                  {hgsList.map((h) => (
                    <tr key={h.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3">{h.gecisNoktasi}</td>
                      <td className="px-4 py-3">{formatDate(h.gecisTarihi)}</td>
                      <td className="px-4 py-3">{formatTL(h.tutar)}</td>
                      <td className="px-4 py-3">{h.cezaTutari > 0 ? formatTL(h.cezaTutari) : "-"}</td>
                      <td className="px-4 py-3 font-medium">{formatTL(h.tutar + h.cezaTutari)}</td>
                      <td className="px-4 py-3">
                        {h.durum === "odendi" ? (
                          <StatusBadge label="Ödendi" className="bg-green-100 text-green-800" />
                        ) : h.durum === "itiraz" ? (
                          <StatusBadge label="İtiraz" className="bg-yellow-100 text-yellow-800" />
                        ) : (
                          <StatusBadge label="Ödenmemiş" className="bg-red-100 text-red-800" />
                        )}
                      </td>
                    </tr>
                  ))}
                  {hgsList.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Henüz HGS kaydı yok</td></tr>
                  )}
                </tbody>
              </table>
              {hgsList.length > 0 && (
                <div className="border-t border-border px-4 py-3 bg-muted/30 flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Ödenmemiş: {hgsList.filter((h) => h.durum === "odenmemis").length} kayıt
                  </span>
                  <span className="font-semibold">
                    Toplam Ödenmemiş: {formatTL(hgsList.filter((h) => h.durum === "odenmemis").reduce((s, h) => s + h.tutar + h.cezaTutari, 0))}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "takip" && (
        <div>
          {locLoading ? (
            <div className="flex justify-center py-8"><LoadingSpinner /></div>
          ) : locations.length > 0 ? (
            <div className="space-y-4">
              {/* Harita */}
              <VehicleMap
                height="350px"
                showRoute={true}
                markers={locations.map((loc, i) => ({
                  id: loc.id,
                  enlem: loc.enlem,
                  boylam: loc.boylam,
                  label: i === 0 ? "Son Konum" : `Konum ${i + 1}`,
                  popup: [
                    loc.adres || `${loc.enlem.toFixed(4)}, ${loc.boylam.toFixed(4)}`,
                    `Hız: ${loc.hiz.toFixed(0)} km/s | Motor: ${loc.motor ? "Açık" : "Kapalı"}`,
                    `<em>${new Date(loc.kayitZamani).toLocaleString("tr-TR")}</em>`,
                  ].join("<br/>"),
                  color: i === 0 ? "blue" : "gray",
                  isMain: i === 0,
                }))}
              />

              {/* Son Konum Kartı */}
              <div className="rounded-lg border-2 border-blue-200 bg-blue-50 p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                    <MapPin className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-xs text-blue-600 font-medium">Son Bilinen Konum</div>
                    <div className="text-sm font-semibold text-blue-800">{locations[0].adres || `${locations[0].enlem.toFixed(4)}, ${locations[0].boylam.toFixed(4)}`}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <Navigation className="h-4 w-4" />
                    <span>{locations[0].hiz.toFixed(0)} km/s</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <Power className="h-4 w-4" />
                    <span>{locations[0].motor ? "Motor Açık" : "Motor Kapalı"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <Clock className="h-4 w-4" />
                    <span>{new Date(locations[0].kayitZamani).toLocaleString("tr-TR")}</span>
                  </div>
                  <div className="text-sm text-blue-600">
                    {locations[0].enlem.toFixed(6)}, {locations[0].boylam.toFixed(6)}
                  </div>
                </div>
              </div>

              {/* Konum Geçmişi */}
              <div className="overflow-hidden rounded-lg border border-border">
                <div className="px-4 py-3 border-b bg-muted/50 font-medium text-sm">Konum Geçmişi</div>
                <table className="w-full text-sm">
                  <thead><tr className="border-b bg-muted/30">
                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Zaman</th>
                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Adres / Koordinat</th>
                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Hız</th>
                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Motor</th>
                  </tr></thead>
                  <tbody>
                    {locations.map((loc) => (
                      <tr key={loc.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="px-4 py-2 text-xs">{new Date(loc.kayitZamani).toLocaleString("tr-TR")}</td>
                        <td className="px-4 py-2 text-xs">{loc.adres || `${loc.enlem.toFixed(4)}, ${loc.boylam.toFixed(4)}`}</td>
                        <td className="px-4 py-2 text-xs">{loc.hiz.toFixed(0)} km/s</td>
                        <td className="px-4 py-2">
                          {loc.motor ? (
                            <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded">
                              <Power className="h-3 w-3" /> Açık
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-0.5 rounded">
                              <Power className="h-3 w-3" /> Kapalı
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <MapPin className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>Bu araç için konum bilgisi bulunmuyor</p>
            </div>
          )}
        </div>
      )}

      <StatusLegend groups={[
        { title: "Araç Durumu", items: Object.values(VEHICLE_STATUS) },
        { title: "Sözleşme Durumu", items: Object.values(CONTRACT_STATUS) },
        { title: "Hasar Durumu", items: Object.values(DAMAGE_STATUS) },
      ]} />
    </div>
  );
}
