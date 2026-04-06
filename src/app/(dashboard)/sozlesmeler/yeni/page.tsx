"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/layout/page-header";
import { CONTRACT_TYPES } from "@/lib/constants";
import { formatTL } from "@/lib/format";

type Vehicle = { id: string; plaka: string; marka: string; model: string; km: number; gunlukFiyat: number };
type Customer = { id: string; tip: string; ad: string | null; soyad: string | null; firmaAdi: string | null; telefon: string };

export default function NewContractPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const router = useRouter();

  useEffect(() => {
    if (role === "operator") {
      router.push("/sozlesmeler");
    }
  }, [role, router]);

  const [step, setStep] = useState(1);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchV, setSearchV] = useState("");
  const [searchC, setSearchC] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [form, setForm] = useState({
    tip: "gunluk", baslangicTarihi: "", bitisTarihi: "", gunlukFiyat: 0,
    toplamTutar: 0, depozito: 0, indirim: 0, teslimNotu: "", ekSurucu: "", notes: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch available vehicles
  useEffect(() => {
    fetch(`/api/araclar?limit=100&durum=musait&search=${searchV}`)
      .then((r) => r.json())
      .then((d) => setVehicles(d.data || []));
  }, [searchV]);

  // Fetch customers
  useEffect(() => {
    fetch(`/api/musteriler?limit=100&search=${searchC}`)
      .then((r) => r.json())
      .then((d) => setCustomers(d.data || []));
  }, [searchC]);

  // Auto-calculate total
  useEffect(() => {
    if (form.baslangicTarihi && form.bitisTarihi && form.gunlukFiyat) {
      const start = new Date(form.baslangicTarihi);
      const end = new Date(form.bitisTarihi);
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      const total = days * form.gunlukFiyat - form.indirim;
      setForm((prev) => ({ ...prev, toplamTutar: Math.max(0, total) }));
    }
  }, [form.baslangicTarihi, form.bitisTarihi, form.gunlukFiyat, form.indirim]);

  // Set price from vehicle
  useEffect(() => {
    if (selectedVehicle) {
      setForm((prev) => ({ ...prev, gunlukFiyat: selectedVehicle.gunlukFiyat }));
    }
  }, [selectedVehicle]);

  async function handleSubmit() {
    if (!selectedVehicle || !selectedCustomer) return;
    setLoading(true);
    setError("");

    const res = await fetch("/api/sozlesmeler", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        vehicleId: selectedVehicle.id,
        customerId: selectedCustomer.id,
        teslimKm: selectedVehicle.km,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Bir hata oluştu");
      setLoading(false);
      return;
    }

    const contract = await res.json();
    router.push(`/sozlesmeler/${contract.id}`);
  }

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
  const labelClass = "block text-sm font-medium mb-1";

  const customerName = (c: Customer) => c.tip === "kurumsal" ? c.firmaAdi : `${c.ad} ${c.soyad}`;

  if (role === "operator") return null;

  return (
    <div>
      <PageHeader title="Yeni Sözleşme" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Sözleşmeler", href: "/sozlesmeler" }, { label: "Yeni Sözleşme" }]} />

      {/* Steps */}
      <div className="flex items-center gap-4 mb-6">
        {[{ n: 1, l: "Müşteri Seç" }, { n: 2, l: "Araç Seç" }, { n: 3, l: "Detaylar" }].map((s) => (
          <div key={s.n} className={`flex items-center gap-2 ${step >= s.n ? "text-primary" : "text-muted-foreground"}`}>
            <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${step >= s.n ? "bg-primary text-white" : "bg-muted"}`}>{s.n}</div>
            <span className="text-sm font-medium">{s.l}</span>
            {s.n < 3 && <div className="w-12 h-px bg-border" />}
          </div>
        ))}
      </div>

      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 mb-4">{error}</div>}

      {/* Step 1: Customer */}
      {step === 1 && (
        <div className="space-y-4">
          <input className={inputClass + " max-w-md"} placeholder="Müşteri ara..." value={searchC} onChange={(e) => setSearchC(e.target.value)} />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {customers.map((c) => (
              <button key={c.id} type="button" onClick={() => { setSelectedCustomer(c); setStep(2); }}
                className={`text-left rounded-lg border p-4 hover:border-primary transition-colors ${selectedCustomer?.id === c.id ? "border-primary bg-primary/5" : "border-border"}`}>
                <div className="font-medium">{customerName(c)}</div>
                <div className="text-sm text-muted-foreground">{c.telefon}</div>
                <span className={`inline-block mt-1 text-xs rounded-full px-2 py-0.5 ${c.tip === "kurumsal" ? "bg-purple-100 text-purple-800" : "bg-blue-100 text-blue-800"}`}>
                  {c.tip === "kurumsal" ? "Kurumsal" : "Bireysel"}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Vehicle */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="rounded-lg bg-muted/50 p-3 text-sm">
            Seçilen müşteri: <strong>{customerName(selectedCustomer!)}</strong>
            <button onClick={() => setStep(1)} className="ml-3 text-primary hover:underline text-xs">Değiştir</button>
          </div>
          <input className={inputClass + " max-w-md"} placeholder="Plaka veya araç ara..." value={searchV} onChange={(e) => setSearchV(e.target.value)} />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {vehicles.map((v) => (
              <button key={v.id} type="button" onClick={() => { setSelectedVehicle(v); setStep(3); }}
                className={`text-left rounded-lg border p-4 hover:border-primary transition-colors ${selectedVehicle?.id === v.id ? "border-primary bg-primary/5" : "border-border"}`}>
                <div className="font-mono font-bold">{v.plaka}</div>
                <div className="text-sm">{v.marka} {v.model}</div>
                <div className="text-sm text-muted-foreground">{formatTL(v.gunlukFiyat)}/gün</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Details */}
      {step === 3 && (
        <div className="space-y-6 max-w-4xl">
          <div className="rounded-lg bg-muted/50 p-3 text-sm flex gap-6">
            <span>Müşteri: <strong>{customerName(selectedCustomer!)}</strong> <button onClick={() => setStep(1)} className="text-primary hover:underline text-xs ml-1">Değiştir</button></span>
            <span>Araç: <strong>{selectedVehicle!.plaka} - {selectedVehicle!.marka} {selectedVehicle!.model}</strong> <button onClick={() => setStep(2)} className="text-primary hover:underline text-xs ml-1">Değiştir</button></span>
          </div>

          <div className="rounded-lg border border-border p-6">
            <h3 className="text-lg font-semibold mb-4">Kiralama Detayları</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Kiralama Tipi</label>
                <select className={inputClass} value={form.tip} onChange={(e) => setForm({ ...form, tip: e.target.value })}>
                  {CONTRACT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Başlangıç Tarihi *</label>
                <input type="date" className={inputClass} value={form.baslangicTarihi} onChange={(e) => setForm({ ...form, baslangicTarihi: e.target.value })} required />
              </div>
              <div>
                <label className={labelClass}>Bitiş Tarihi *</label>
                <input type="date" className={inputClass} value={form.bitisTarihi} onChange={(e) => setForm({ ...form, bitisTarihi: e.target.value })} required />
              </div>
              <div>
                <label className={labelClass}>Günlük Fiyat (TL)</label>
                <input type="number" className={inputClass} value={form.gunlukFiyat} onChange={(e) => setForm({ ...form, gunlukFiyat: parseFloat(e.target.value) || 0 })} min={0} />
              </div>
              <div>
                <label className={labelClass}>İndirim (TL)</label>
                <input type="number" className={inputClass} value={form.indirim} onChange={(e) => setForm({ ...form, indirim: parseFloat(e.target.value) || 0 })} min={0} />
              </div>
              <div>
                <label className={labelClass}>Depozito (TL)</label>
                <input type="number" className={inputClass} value={form.depozito} onChange={(e) => setForm({ ...form, depozito: parseFloat(e.target.value) || 0 })} min={0} />
              </div>
            </div>

            <div className="mt-4 p-4 bg-primary/5 rounded-lg">
              <span className="text-sm text-muted-foreground">Toplam Tutar: </span>
              <span className="text-xl font-bold text-primary">{formatTL(form.toplamTutar)}</span>
            </div>
          </div>

          <div className="rounded-lg border border-border p-6">
            <h3 className="text-lg font-semibold mb-4">Ek Bilgiler</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className={labelClass}>Ek Sürücü</label><input className={inputClass} value={form.ekSurucu} onChange={(e) => setForm({ ...form, ekSurucu: e.target.value })} /></div>
              <div><label className={labelClass}>Teslim Notu</label><input className={inputClass} value={form.teslimNotu} onChange={(e) => setForm({ ...form, teslimNotu: e.target.value })} /></div>
              <div className="md:col-span-2"><label className={labelClass}>Notlar</label><textarea className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} /></div>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={handleSubmit} disabled={loading || !form.baslangicTarihi || !form.bitisTarihi}
              className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors">
              {loading ? "Oluşturuluyor..." : "Sözleşme Oluştur"}
            </button>
            <button onClick={() => setStep(2)} className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium hover:bg-muted transition-colors">Geri</button>
          </div>
        </div>
      )}
    </div>
  );
}
