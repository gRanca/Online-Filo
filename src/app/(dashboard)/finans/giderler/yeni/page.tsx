"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/layout/page-header";
import { EXPENSE_CATEGORIES } from "@/lib/constants";

type Vehicle = { id: string; plaka: string; marka: string; model: string };

export default function NewExpensePage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const router = useRouter();

  useEffect(() => {
    if (role === "operator") {
      router.push("/finans/giderler");
    }
  }, [role, router]);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [form, setForm] = useState({ vehicleId: "", kategori: "diger", tutar: 0, tarih: new Date().toISOString().split("T")[0], aciklama: "", belgeNo: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/araclar?limit=100").then((r) => r.json()).then((d) => setVehicles(d.data || []));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/finans/giderler", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, vehicleId: form.vehicleId || null }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Bir hata oluştu");
      setLoading(false);
      return;
    }

    router.push("/finans/giderler");
  }

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  if (role === "operator") return null;

  return (
    <div>
      <PageHeader title="Yeni Gider" breadcrumbs={[{ label: "Finans", href: "/finans" }, { label: "Giderler", href: "/finans/giderler" }, { label: "Yeni Gider" }]} />
      <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl rounded-lg border border-border p-6">
        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Kategori *</label>
            <select className={inputClass} value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
              {EXPENSE_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Araç (opsiyonel)</label>
            <select className={inputClass} value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}>
              <option value="">Genel gider</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plaka} - {v.marka} {v.model}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tutar (TL) *</label>
            <input type="number" className={inputClass} value={form.tutar} onChange={(e) => setForm({ ...form, tutar: parseFloat(e.target.value) || 0 })} min={0} step="0.01" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tarih *</label>
            <input type="date" className={inputClass} value={form.tarih} onChange={(e) => setForm({ ...form, tarih: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Belge No</label>
            <input className={inputClass} value={form.belgeNo} onChange={(e) => setForm({ ...form, belgeNo: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Açıklama</label>
          <textarea className={inputClass} value={form.aciklama} onChange={(e) => setForm({ ...form, aciklama: e.target.value })} rows={2} />
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors">
            {loading ? "Kaydediliyor..." : "Kaydet"}
          </button>
          <button type="button" onClick={() => router.back()} className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium hover:bg-muted transition-colors">İptal</button>
        </div>
      </form>
    </div>
  );
}
