"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/layout/page-header";
import { MAINTENANCE_TYPES } from "@/lib/constants";

type Vehicle = { id: string; plaka: string; marka: string; model: string };

export default function NewMaintenancePage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const router = useRouter();

  useEffect(() => {
    if (role === "operator") {
      router.push("/bakim-hasar");
    }
  }, [role, router]);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [form, setForm] = useState({ vehicleId: "", tip: "periyodik", aciklama: "", baslangic: new Date().toISOString().split("T")[0], bitis: "", km: "", maliyet: 0, servis: "", durum: "devam", notes: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/araclar?limit=100").then((r) => r.json()).then((d) => setVehicles(d.data || []));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await fetch("/api/bakim", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, km: form.km ? parseInt(form.km) : null, bitis: form.bitis || null }),
    });
    if (!res.ok) { const d = await res.json(); setError(typeof d.error === "string" ? d.error : "Hata"); setLoading(false); return; }
    router.push("/bakim-hasar");
  }

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  if (role === "operator") return null;

  return (
    <div>
      <PageHeader title="Yeni Bakım Kaydı" breadcrumbs={[{ label: "Bakım & Hasar", href: "/bakim-hasar" }, { label: "Yeni Bakım" }]} />
      <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl rounded-lg border border-border p-6">
        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Araç *</label>
            <select className={inputClass} value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} required>
              <option value="">Seçiniz</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plaka} - {v.marka} {v.model}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Bakım Tipi *</label>
            <select className={inputClass} value={form.tip} onChange={(e) => setForm({ ...form, tip: e.target.value })}>
              {MAINTENANCE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Başlangıç *</label>
            <input type="date" className={inputClass} value={form.baslangic} onChange={(e) => setForm({ ...form, baslangic: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Bitiş</label>
            <input type="date" className={inputClass} value={form.bitis} onChange={(e) => setForm({ ...form, bitis: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Km</label>
            <input type="number" className={inputClass} value={form.km} onChange={(e) => setForm({ ...form, km: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Maliyet (TL)</label>
            <input type="number" className={inputClass} value={form.maliyet} onChange={(e) => setForm({ ...form, maliyet: parseFloat(e.target.value) || 0 })} min={0} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Servis</label>
            <input className={inputClass} value={form.servis} onChange={(e) => setForm({ ...form, servis: e.target.value })} placeholder="Servis adı" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Durum</label>
            <select className={inputClass} value={form.durum} onChange={(e) => setForm({ ...form, durum: e.target.value })}>
              <option value="devam">Devam Ediyor</option>
              <option value="tamamlandi">Tamamlandı</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Açıklama *</label>
          <textarea className={inputClass} value={form.aciklama} onChange={(e) => setForm({ ...form, aciklama: e.target.value })} rows={2} required />
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">{loading ? "Kaydediliyor..." : "Kaydet"}</button>
          <button type="button" onClick={() => router.back()} className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium hover:bg-muted">İptal</button>
        </div>
      </form>
    </div>
  );
}
