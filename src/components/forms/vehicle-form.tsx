"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FUEL_TYPES, TRANSMISSION_TYPES, VEHICLE_GROUPS } from "@/lib/constants";

type VehicleData = {
  id?: string;
  plaka: string;
  marka: string;
  model: string;
  modelYili: number;
  yakitTipi: string;
  vitesTipi: string;
  renk: string;
  sasiNo?: string | null;
  motorNo?: string | null;
  ruhsatNo?: string | null;
  km: number;
  durum: string;
  grup?: string | null;
  gunlukFiyat: number;
  sigortaBitis?: string | null;
  muayeneBitis?: string | null;
  kaskoVade?: string | null;
  notes?: string | null;
};

type Props = {
  initialData?: VehicleData;
  isEdit?: boolean;
};

const defaultData: VehicleData = {
  plaka: "", marka: "", model: "", modelYili: 2025, yakitTipi: "Benzin",
  vitesTipi: "Otomatik", renk: "", km: 0, durum: "musait", gunlukFiyat: 0,
};

function toDateInputValue(d: string | null | undefined): string {
  if (!d) return "";
  return new Date(d).toISOString().split("T")[0];
}

export function VehicleForm({ initialData, isEdit }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<VehicleData>(initialData ? {
    ...initialData,
    sigortaBitis: toDateInputValue(initialData.sigortaBitis),
    muayeneBitis: toDateInputValue(initialData.muayeneBitis),
    kaskoVade: toDateInputValue(initialData.kaskoVade),
  } : defaultData);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (field: keyof VehicleData, value: string | number) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const url = isEdit ? `/api/araclar/${initialData?.id}` : "/api/araclar";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = await res.json();
      if (typeof data.error === "string") {
        setError(data.error);
      } else if (data.error?.fieldErrors) {
        const msgs = Object.entries(data.error.fieldErrors)
          .map(([field, errs]) => `${field}: ${(errs as string[]).join(", ")}`)
          .join(" | ");
        setError(msgs);
      } else if (data.error?.formErrors?.length) {
        setError(data.error.formErrors.join(", "));
      } else {
        setError("Bir hata oluştu");
      }
      setLoading(false);
      return;
    }

    const vehicle = await res.json();
    router.push(`/araclar/${vehicle.id}`);
    router.refresh();
  }

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
  const labelClass = "block text-sm font-medium mb-1";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
      )}

      {/* Temel Bilgiler */}
      <div className="rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Temel Bilgiler</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Plaka *</label>
            <input className={inputClass} value={form.plaka} onChange={(e) => set("plaka", e.target.value.toUpperCase().replace(/\s/g, ""))} required placeholder="34ABC1234" maxLength={10} />
            <p className="text-xs text-muted-foreground mt-1">Format: İl kodu + Harf + Rakam (Örn: 34ABC1234)</p>
          </div>
          <div>
            <label className={labelClass}>Marka *</label>
            <input className={inputClass} value={form.marka} onChange={(e) => set("marka", e.target.value)} required placeholder="Toyota" />
          </div>
          <div>
            <label className={labelClass}>Model *</label>
            <input className={inputClass} value={form.model} onChange={(e) => set("model", e.target.value)} required placeholder="Corolla" />
          </div>
          <div>
            <label className={labelClass}>Model Yılı *</label>
            <input type="number" className={inputClass} value={form.modelYili} onChange={(e) => set("modelYili", parseInt(e.target.value))} required min={2000} max={2030} />
          </div>
          <div>
            <label className={labelClass}>Yakıt Tipi *</label>
            <select className={inputClass} value={form.yakitTipi} onChange={(e) => set("yakitTipi", e.target.value)}>
              {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Vites Tipi *</label>
            <select className={inputClass} value={form.vitesTipi} onChange={(e) => set("vitesTipi", e.target.value)}>
              {TRANSMISSION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Renk *</label>
            <input className={inputClass} value={form.renk} onChange={(e) => set("renk", e.target.value)} required placeholder="Beyaz" />
          </div>
          <div>
            <label className={labelClass}>Kilometre</label>
            <input type="number" className={inputClass} value={form.km} onChange={(e) => set("km", parseInt(e.target.value) || 0)} min={0} />
          </div>
          <div>
            <label className={labelClass}>Günlük Fiyat (TL)</label>
            <input type="number" className={inputClass} value={form.gunlukFiyat} onChange={(e) => set("gunlukFiyat", parseFloat(e.target.value) || 0)} min={0} step="0.01" />
          </div>
          <div>
            <label className={labelClass}>Grup</label>
            <select className={inputClass} value={form.grup || ""} onChange={(e) => set("grup", e.target.value)}>
              <option value="">Seçiniz</option>
              {VEHICLE_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Teknik Bilgiler */}
      <div className="rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Teknik Bilgiler</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Şasi No</label>
            <input className={inputClass} value={form.sasiNo || ""} onChange={(e) => set("sasiNo", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Motor No</label>
            <input className={inputClass} value={form.motorNo || ""} onChange={(e) => set("motorNo", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Ruhsat No</label>
            <input className={inputClass} value={form.ruhsatNo || ""} onChange={(e) => set("ruhsatNo", e.target.value)} />
          </div>
        </div>
      </div>

      {/* Tarihler */}
      <div className="rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Belge Tarihleri</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Sigorta Bitiş</label>
            <input type="date" className={inputClass} value={form.sigortaBitis || ""} onChange={(e) => set("sigortaBitis", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Muayene Bitiş</label>
            <input type="date" className={inputClass} value={form.muayeneBitis || ""} onChange={(e) => set("muayeneBitis", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Kasko Vade</label>
            <input type="date" className={inputClass} value={form.kaskoVade || ""} onChange={(e) => set("kaskoVade", e.target.value)} />
          </div>
        </div>
      </div>

      {/* Notlar */}
      <div className="rounded-lg border border-border p-6">
        <label className={labelClass}>Notlar</label>
        <textarea className={inputClass + " min-h-[80px]"} value={form.notes || ""} onChange={(e) => set("notes", e.target.value)} rows={3} />
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={loading} className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors">
          {loading ? "Kaydediliyor..." : isEdit ? "Güncelle" : "Kaydet"}
        </button>
        <button type="button" onClick={() => router.back()} className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium hover:bg-muted transition-colors">
          İptal
        </button>
      </div>
    </form>
  );
}
