"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Send, CheckSquare, Square } from "lucide-react";

type Customer = { id: string; tip: string; ad: string | null; soyad: string | null; firmaAdi: string | null; telefon: string };
type Template = { id: string; ad: string; icerik: string };

export default function SmsBulkSendPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [templateId, setTemplateId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/musteriler?limit=100").then((r) => r.json()).then((j) => setCustomers(j.data));
    fetch("/api/sms/sablonlar?limit=100").then((r) => r.json()).then((j) => setTemplates(j.data));
  }, []);

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === customers.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(customers.map((c) => c.id)));
  };

  const customerName = (c: Customer) => c.tip === "kurumsal" ? c.firmaAdi : `${c.ad} ${c.soyad}`;

  async function handleSubmit() {
    if (!templateId || selectedIds.size === 0) return;
    setSubmitting(true);
    const res = await fetch("/api/sms/toplu-gonder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId, customerIds: Array.from(selectedIds) }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (res.ok) {
      setResult(`${data.gonderilen} müşteriye SMS kuyruğa eklendi.`);
      setTimeout(() => router.push("/sms"), 2000);
    }
  }

  const selectedTemplate = templates.find((t) => t.id === templateId);
  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <PageHeader title="Toplu SMS Gönder" breadcrumbs={[{ label: "SMS", href: "/sms" }, { label: "Toplu Gönder" }]} />

      {result && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 mb-6 text-green-800 text-sm">{result}</div>
      )}

      <div className="max-w-4xl space-y-6">
        {/* Şablon Seçimi */}
        <div>
          <label className="block text-sm font-medium mb-1">SMS Şablonu *</label>
          <select className={inputClass} value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
            <option value="">Şablon seçin...</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.ad}</option>)}
          </select>
          {selectedTemplate && (
            <div className="mt-2 rounded-lg border border-dashed border-border p-3 bg-muted/30">
              <div className="text-xs text-muted-foreground mb-1">Şablon Önizleme</div>
              <p className="text-sm font-mono">{selectedTemplate.icerik}</p>
            </div>
          )}
        </div>

        {/* Müşteri Seçimi */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium">Müşteriler ({selectedIds.size} / {customers.length} seçili)</label>
            <button type="button" onClick={toggleAll} className="text-xs text-primary hover:underline">
              {selectedIds.size === customers.length ? "Hiçbirini Seçme" : "Tümünü Seç"}
            </button>
          </div>
          <div className="rounded-lg border border-border max-h-80 overflow-y-auto">
            {customers.map((c) => {
              const selected = selectedIds.has(c.id);
              return (
                <button key={c.id} type="button" onClick={() => toggle(c.id)}
                  className={`w-full text-left flex items-center gap-3 px-4 py-2.5 border-b border-border last:border-0 transition-colors ${selected ? "bg-blue-50" : "hover:bg-muted/30"}`}>
                  {selected ? <CheckSquare className="h-4 w-4 text-primary shrink-0" /> : <Square className="h-4 w-4 text-muted-foreground shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium">{customerName(c)}</span>
                    <span className="text-xs text-muted-foreground ml-2">{c.telefon}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <button onClick={handleSubmit} disabled={submitting || !templateId || selectedIds.size === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Send className="h-4 w-4" />
          {submitting ? "Gönderiliyor..." : `${selectedIds.size} Müşteriye SMS Gönder`}
        </button>
      </div>
    </div>
  );
}
