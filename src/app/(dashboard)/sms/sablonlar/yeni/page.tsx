"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { SMS_TEMPLATE_CATEGORIES, SMS_VARIABLES } from "@/lib/constants";

export default function NewTemplatePage() {
  const router = useRouter();
  const [form, setForm] = useState({ ad: "", icerik: "", kategori: "genel", aktif: true });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const insertVariable = (key: string) => {
    setForm((f) => ({ ...f, icerik: f.icerik + key }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/sms/sablonlar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error?.fieldErrors ? Object.values(d.error.fieldErrors).flat().join(", ") : "Hata oluştu");
      setSubmitting(false);
      return;
    }
    router.push("/sms/sablonlar");
  }

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <PageHeader title="Yeni SMS Şablonu" breadcrumbs={[{ label: "SMS", href: "/sms" }, { label: "Şablonlar", href: "/sms/sablonlar" }, { label: "Yeni" }]} />

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}

        <div>
          <label className="block text-sm font-medium mb-1">Şablon Adı *</label>
          <input className={inputClass} value={form.ad} onChange={(e) => setForm({ ...form, ad: e.target.value })} required placeholder="Örn: İade Hatırlatma" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Kategori</label>
          <select className={inputClass} value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
            {SMS_TEMPLATE_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Mesaj İçeriği *</label>
          <div className="flex flex-wrap gap-1 mb-2">
            {SMS_VARIABLES.map((v) => (
              <button key={v.key} type="button" onClick={() => insertVariable(v.key)}
                className="rounded-md bg-blue-50 border border-blue-200 px-2 py-1 text-xs text-blue-700 hover:bg-blue-100 transition-colors">
                {v.label} <span className="font-mono">{v.key}</span>
              </button>
            ))}
          </div>
          <textarea className={inputClass} rows={4} value={form.icerik} onChange={(e) => setForm({ ...form, icerik: e.target.value })} required
            placeholder="Sayın {musteriAd}, {plaka} plakalı aracınızın..." />
        </div>

        {form.icerik && (
          <div className="rounded-lg border border-dashed border-border p-4 bg-muted/30">
            <div className="text-xs font-medium text-muted-foreground mb-1">Önizleme</div>
            <p className="text-sm">{form.icerik
              .replace("{musteriAd}", "Ahmet Yılmaz")
              .replace("{plaka}", "34ABC1234")
              .replace("{tarih}", new Date().toLocaleDateString("tr-TR"))
              .replace("{tutar}", "15.000 TL")
              .replace("{sozlesmeNo}", "FLO-2026-00001")
              .replace("{bitisTarihi}", "15.04.2026")
            }</p>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input type="checkbox" id="aktif" checked={form.aktif} onChange={(e) => setForm({ ...form, aktif: e.target.checked })} className="rounded" />
          <label htmlFor="aktif" className="text-sm">Aktif</label>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={submitting} className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            {submitting ? "Kaydediliyor..." : "Kaydet"}
          </button>
          <button type="button" onClick={() => router.back()} className="rounded-lg border border-border px-6 py-2 text-sm font-medium hover:bg-muted">İptal</button>
        </div>
      </form>
    </div>
  );
}
