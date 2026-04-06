"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/layout/page-header";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { formatKm } from "@/lib/format";

export default function ContractReturnPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const router = useRouter();

  useEffect(() => {
    if (role === "operator") {
      router.push(`/sozlesmeler/${id}`);
    }
  }, [role, router, id]);

  const [contract, setContract] = useState<{ sozlesmeNo: string; teslimKm: number; vehicle: { plaka: string; marka: string; model: string } } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ iadeTarihi: new Date().toISOString().split("T")[0], iadeKm: 0, iadeNotu: "" });

  useEffect(() => {
    fetch(`/api/sozlesmeler/${id}`)
      .then((r) => r.json())
      .then((d) => { setContract(d); setForm((f) => ({ ...f, iadeKm: d.teslimKm || 0 })); setLoading(false); });
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const res = await fetch(`/api/sozlesmeler/${id}/iade`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Bir hata oluştu");
      setSubmitting(false);
      return;
    }

    router.push(`/sozlesmeler/${id}`);
    router.refresh();
  }

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  if (!contract) return <div className="text-center py-20 text-muted-foreground">Sözleşme bulunamadı</div>;
  if (role === "operator") return null;

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <PageHeader title="Araç İade" breadcrumbs={[{ label: "Sözleşmeler", href: "/sozlesmeler" }, { label: contract.sozlesmeNo, href: `/sozlesmeler/${id}` }, { label: "İade" }]} />

      <div className="max-w-2xl">
        <div className="rounded-lg bg-muted/50 p-4 mb-6 text-sm">
          <strong>{contract.sozlesmeNo}</strong> - {contract.vehicle.plaka} ({contract.vehicle.marka} {contract.vehicle.model})
          <br />Teslim Km: {formatKm(contract.teslimKm)}
        </div>

        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-border p-6">
          <div>
            <label className="block text-sm font-medium mb-1">İade Tarihi *</label>
            <input type="date" className={inputClass} value={form.iadeTarihi} onChange={(e) => setForm({ ...form, iadeTarihi: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">İade Km *</label>
            <input type="number" className={inputClass} value={form.iadeKm} onChange={(e) => setForm({ ...form, iadeKm: parseInt(e.target.value) || 0 })} required min={contract.teslimKm} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">İade Notu</label>
            <textarea className={inputClass} value={form.iadeNotu} onChange={(e) => setForm({ ...form, iadeNotu: e.target.value })} rows={3} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50 transition-colors">
              {submitting ? "İşleniyor..." : "İadeyi Tamamla"}
            </button>
            <button type="button" onClick={() => router.back()} className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium hover:bg-muted transition-colors">İptal</button>
          </div>
        </form>
      </div>
    </div>
  );
}
