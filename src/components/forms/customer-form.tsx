"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type CustomerData = {
  id?: string;
  tip: string;
  ad?: string | null;
  soyad?: string | null;
  tcKimlik?: string | null;
  dogumTarihi?: string | null;
  ehliyetNo?: string | null;
  ehliyetTarihi?: string | null;
  firmaAdi?: string | null;
  vergiNo?: string | null;
  vergiDairesi?: string | null;
  yetkiliAd?: string | null;
  telefon: string;
  telefon2?: string | null;
  email?: string | null;
  adres?: string | null;
  il?: string | null;
  ilce?: string | null;
  notes?: string | null;
};

type Props = { initialData?: CustomerData; isEdit?: boolean };

const defaultData: CustomerData = { tip: "bireysel", telefon: "" };

function toDateVal(d: string | null | undefined): string {
  if (!d) return "";
  return new Date(d).toISOString().split("T")[0];
}

export function CustomerForm({ initialData, isEdit }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<CustomerData>(initialData ? {
    ...initialData,
    dogumTarihi: toDateVal(initialData.dogumTarihi),
    ehliyetTarihi: toDateVal(initialData.ehliyetTarihi),
  } : defaultData);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (field: keyof CustomerData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const url = isEdit ? `/api/musteriler/${initialData?.id}` : "/api/musteriler";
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

    const customer = await res.json();
    router.push(`/musteriler/${customer.id}`);
    router.refresh();
  }

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
  const labelClass = "block text-sm font-medium mb-1";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}

      {/* Tip Secimi */}
      <div className="flex gap-4">
        {["bireysel", "kurumsal"].map((t) => (
          <button key={t} type="button" onClick={() => set("tip", t)}
            className={`rounded-lg px-6 py-2.5 text-sm font-medium border transition-colors ${form.tip === t ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted"}`}>
            {t === "bireysel" ? "Bireysel" : "Kurumsal"}
          </button>
        ))}
      </div>

      {/* Bireysel */}
      {form.tip === "bireysel" && (
        <div className="rounded-lg border border-border p-6">
          <h3 className="text-lg font-semibold mb-4">Kişisel Bilgiler</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className={labelClass}>Ad *</label><input className={inputClass} value={form.ad || ""} onChange={(e) => set("ad", e.target.value)} required /></div>
            <div><label className={labelClass}>Soyad *</label><input className={inputClass} value={form.soyad || ""} onChange={(e) => set("soyad", e.target.value)} required /></div>
            <div>
              <label className={labelClass}>TC Kimlik No</label>
              <input className={inputClass} value={form.tcKimlik || ""} onChange={(e) => set("tcKimlik", e.target.value.replace(/\D/g, ""))} maxLength={11} placeholder="12345678901" />
              <p className="text-xs text-muted-foreground mt-1">11 haneli, sadece rakam</p>
            </div>
            <div><label className={labelClass}>Doğum Tarihi</label><input type="date" className={inputClass} value={form.dogumTarihi || ""} onChange={(e) => set("dogumTarihi", e.target.value)} /></div>
            <div><label className={labelClass}>Ehliyet No</label><input className={inputClass} value={form.ehliyetNo || ""} onChange={(e) => set("ehliyetNo", e.target.value)} /></div>
            <div><label className={labelClass}>Ehliyet Tarihi</label><input type="date" className={inputClass} value={form.ehliyetTarihi || ""} onChange={(e) => set("ehliyetTarihi", e.target.value)} /></div>
          </div>
        </div>
      )}

      {/* Kurumsal */}
      {form.tip === "kurumsal" && (
        <div className="rounded-lg border border-border p-6">
          <h3 className="text-lg font-semibold mb-4">Firma Bilgileri</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className={labelClass}>Firma Adı *</label><input className={inputClass} value={form.firmaAdi || ""} onChange={(e) => set("firmaAdi", e.target.value)} required /></div>
            <div>
              <label className={labelClass}>Vergi No (VKN)</label>
              <input className={inputClass} value={form.vergiNo || ""} onChange={(e) => set("vergiNo", e.target.value.replace(/\D/g, ""))} maxLength={10} placeholder="0012345678" />
              <p className="text-xs text-muted-foreground mt-1">10 haneli, eksikse başına sıfır eklenir</p>
            </div>
            <div><label className={labelClass}>Vergi Dairesi</label><input className={inputClass} value={form.vergiDairesi || ""} onChange={(e) => set("vergiDairesi", e.target.value)} /></div>
            <div><label className={labelClass}>Yetkili Kişi</label><input className={inputClass} value={form.yetkiliAd || ""} onChange={(e) => set("yetkiliAd", e.target.value)} /></div>
          </div>
        </div>
      )}

      {/* İletisim */}
      <div className="rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">İletişim Bilgileri</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Telefon *</label>
            <input className={inputClass} value={form.telefon} onChange={(e) => set("telefon", e.target.value.replace(/[^\d\s\-\(\)]/g, ""))} required placeholder="05XX XXX XX XX" maxLength={15} />
            <p className="text-xs text-muted-foreground mt-1">Format: 05XX XXX XX XX</p>
          </div>
          <div>
            <label className={labelClass}>Telefon 2</label>
            <input className={inputClass} value={form.telefon2 || ""} onChange={(e) => set("telefon2", e.target.value.replace(/[^\d\s\-\(\)]/g, ""))} placeholder="05XX XXX XX XX" maxLength={15} />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input type="email" className={inputClass} value={form.email || ""} onChange={(e) => set("email", e.target.value)} placeholder="ornek@email.com" />
          </div>
          <div><label className={labelClass}>İl</label><input className={inputClass} value={form.il || ""} onChange={(e) => set("il", e.target.value)} /></div>
          <div><label className={labelClass}>İlçe</label><input className={inputClass} value={form.ilce || ""} onChange={(e) => set("ilce", e.target.value)} /></div>
          <div className="md:col-span-3"><label className={labelClass}>Adres</label><textarea className={inputClass} value={form.adres || ""} onChange={(e) => set("adres", e.target.value)} rows={2} /></div>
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
        <button type="button" onClick={() => router.back()} className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium hover:bg-muted transition-colors">İptal</button>
      </div>
    </form>
  );
}
