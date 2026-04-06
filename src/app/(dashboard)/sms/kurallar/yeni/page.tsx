"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { SMS_TRIGGER_TYPES } from "@/lib/constants";

type Template = { id: string; ad: string };

export default function NewRulePage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [form, setForm] = useState({ ad: "", tetikleyici: "", gunOnce: 3, templateId: "", aktif: true });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/sms/sablonlar?limit=100").then((r) => r.json()).then((j) => setTemplates(j.data));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/sms/kurallar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) { setError("Hata oluştu"); setSubmitting(false); return; }
    router.push("/sms/kurallar");
  }

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <PageHeader title="Yeni Otomatik Kural" breadcrumbs={[{ label: "SMS", href: "/sms" }, { label: "Kurallar", href: "/sms/kurallar" }, { label: "Yeni" }]} />

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}

        <div>
          <label className="block text-sm font-medium mb-1">Kural Adı *</label>
          <input className={inputClass} value={form.ad} onChange={(e) => setForm({ ...form, ad: e.target.value })} required placeholder="Örn: İade 3 gün önce hatırlatma" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Tetikleyici *</label>
          <select className={inputClass} value={form.tetikleyici} onChange={(e) => setForm({ ...form, tetikleyici: e.target.value })} required>
            <option value="">Seçin...</option>
            {SMS_TRIGGER_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Kaç gün önce tetiklensin?</label>
          <input type="number" className={inputClass} value={form.gunOnce} onChange={(e) => setForm({ ...form, gunOnce: parseInt(e.target.value) || 0 })} min={0} max={90} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">SMS Şablonu *</label>
          <select className={inputClass} value={form.templateId} onChange={(e) => setForm({ ...form, templateId: e.target.value })} required>
            <option value="">Şablon seçin...</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.ad}</option>)}
          </select>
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
