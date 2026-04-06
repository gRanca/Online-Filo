"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { SMS_TEMPLATE_CATEGORIES, SMS_VARIABLES } from "@/lib/constants";

export default function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [form, setForm] = useState({ ad: "", icerik: "", kategori: "genel", aktif: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/sms/sablonlar/${id}`).then((r) => r.json()).then((d) => {
      setForm({ ad: d.ad, icerik: d.icerik, kategori: d.kategori, aktif: d.aktif });
      setLoading(false);
    });
  }, [id]);

  const insertVariable = (key: string) => {
    setForm((f) => ({ ...f, icerik: f.icerik + key }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const res = await fetch(`/api/sms/sablonlar/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) { setError("Hata oluştu"); setSubmitting(false); return; }
    router.push("/sms/sablonlar");
  }

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <PageHeader title="Şablon Düzenle" breadcrumbs={[{ label: "SMS", href: "/sms" }, { label: "Şablonlar", href: "/sms/sablonlar" }, { label: "Düzenle" }]} />

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}

        <div>
          <label className="block text-sm font-medium mb-1">Şablon Adı *</label>
          <input className={inputClass} value={form.ad} onChange={(e) => setForm({ ...form, ad: e.target.value })} required />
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
                className="rounded-md bg-blue-50 border border-blue-200 px-2 py-1 text-xs text-blue-700 hover:bg-blue-100">
                {v.label}
              </button>
            ))}
          </div>
          <textarea className={inputClass} rows={4} value={form.icerik} onChange={(e) => setForm({ ...form, icerik: e.target.value })} required />
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="aktif" checked={form.aktif} onChange={(e) => setForm({ ...form, aktif: e.target.checked })} className="rounded" />
          <label htmlFor="aktif" className="text-sm">Aktif</label>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={submitting} className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            {submitting ? "Kaydediliyor..." : "Güncelle"}
          </button>
          <button type="button" onClick={() => router.back()} className="rounded-lg border border-border px-6 py-2 text-sm font-medium hover:bg-muted">İptal</button>
        </div>
      </form>
    </div>
  );
}
