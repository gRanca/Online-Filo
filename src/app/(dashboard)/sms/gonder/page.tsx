"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { renderSmsTemplate } from "@/lib/sms";
import { Send } from "lucide-react";

type Customer = { id: string; tip: string; ad: string | null; soyad: string | null; firmaAdi: string | null; telefon: string };
type Template = { id: string; ad: string; icerik: string };

export default function SmsSendPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [telefon, setTelefon] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/sms/sablonlar?limit=100").then((r) => r.json()).then((j) => setTemplates(j.data));
  }, []);

  useEffect(() => {
    if (search.length < 2) { setCustomers([]); return; }
    const t = setTimeout(() => {
      fetch(`/api/musteriler?search=${encodeURIComponent(search)}&limit=10`).then((r) => r.json()).then((j) => setCustomers(j.data));
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const selectCustomer = (c: Customer) => {
    setSelectedCustomer(c);
    setTelefon(c.telefon);
    setSearch("");
    setCustomers([]);
    if (selectedTemplate) {
      const name = c.tip === "kurumsal" ? (c.firmaAdi || "") : `${c.ad || ""} ${c.soyad || ""}`;
      setMesaj(renderSmsTemplate(selectedTemplate.icerik, {
        "{musteriAd}": name, "{plaka}": "", "{tarih}": new Date().toLocaleDateString("tr-TR"),
        "{tutar}": "", "{sozlesmeNo}": "", "{bitisTarihi}": "",
      }));
    }
  };

  const selectTemplate = (t: Template) => {
    setSelectedTemplate(t);
    if (selectedCustomer) {
      const name = selectedCustomer.tip === "kurumsal" ? (selectedCustomer.firmaAdi || "") : `${selectedCustomer.ad || ""} ${selectedCustomer.soyad || ""}`;
      setMesaj(renderSmsTemplate(t.icerik, {
        "{musteriAd}": name, "{plaka}": "", "{tarih}": new Date().toLocaleDateString("tr-TR"),
        "{tutar}": "", "{sozlesmeNo}": "", "{bitisTarihi}": "",
      }));
    } else {
      setMesaj(t.icerik);
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/sms/gonder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        templateId: selectedTemplate?.id,
        customerId: selectedCustomer?.id,
        telefon,
        mesaj,
      }),
    });
    setSubmitting(false);
    if (res.ok) {
      setSuccess(true);
      setTimeout(() => router.push("/sms"), 1500);
    }
  }

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
  const customerName = (c: Customer) => c.tip === "kurumsal" ? c.firmaAdi : `${c.ad} ${c.soyad}`;

  return (
    <div>
      <PageHeader title="SMS Gönder" breadcrumbs={[{ label: "SMS", href: "/sms" }, { label: "Gönder" }]} />

      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 mb-6 text-green-800 text-sm">SMS kuyruğa eklendi. Yönlendiriliyorsunuz...</div>
      )}

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
        {/* Müşteri Seçimi */}
        <div>
          <label className="block text-sm font-medium mb-1">Müşteri</label>
          {selectedCustomer ? (
            <div className="flex items-center gap-2 rounded-lg border border-border p-3 bg-muted/30">
              <span className="text-sm font-medium">{customerName(selectedCustomer)}</span>
              <span className="text-xs text-muted-foreground">({selectedCustomer.telefon})</span>
              <button type="button" onClick={() => { setSelectedCustomer(null); setTelefon(""); }} className="ml-auto text-xs text-red-500 hover:underline">Değiştir</button>
            </div>
          ) : (
            <div className="relative">
              <input className={inputClass} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Müşteri adı veya telefon ile ara..." />
              {customers.length > 0 && (
                <div className="absolute z-10 w-full mt-1 rounded-lg border border-border bg-white shadow-lg max-h-48 overflow-y-auto">
                  {customers.map((c) => (
                    <button key={c.id} type="button" onClick={() => selectCustomer(c)}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-muted/50 border-b border-border last:border-0">
                      <span className="font-medium">{customerName(c)}</span>
                      <span className="text-muted-foreground ml-2">{c.telefon}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Telefon */}
        <div>
          <label className="block text-sm font-medium mb-1">Telefon Numarası *</label>
          <input className={inputClass} value={telefon} onChange={(e) => setTelefon(e.target.value)} required placeholder="05XX XXX XX XX" />
        </div>

        {/* Şablon Seçimi */}
        <div>
          <label className="block text-sm font-medium mb-1">Şablon (Opsiyonel)</label>
          <select className={inputClass} value={selectedTemplate?.id || ""} onChange={(e) => {
            const t = templates.find((t) => t.id === e.target.value);
            if (t) selectTemplate(t); else { setSelectedTemplate(null); setMesaj(""); }
          }}>
            <option value="">Şablon kullanmadan yaz...</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.ad}</option>)}
          </select>
        </div>

        {/* Mesaj */}
        <div>
          <label className="block text-sm font-medium mb-1">Mesaj *</label>
          <textarea className={inputClass} rows={4} value={mesaj} onChange={(e) => setMesaj(e.target.value)} required placeholder="SMS mesajınızı yazın..." />
          <div className="text-xs text-muted-foreground mt-1">{mesaj.length} karakter</div>
        </div>

        <button type="submit" disabled={submitting || !telefon || !mesaj} className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Send className="h-4 w-4" />
          {submitting ? "Gönderiliyor..." : "SMS Gönder"}
        </button>
      </form>
    </div>
  );
}
