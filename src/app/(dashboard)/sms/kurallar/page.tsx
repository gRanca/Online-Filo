"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { SMS_TRIGGER_TYPES } from "@/lib/constants";
import { Plus, Trash2, Play } from "lucide-react";
import { useSession } from "next-auth/react";

type Rule = {
  id: string; ad: string; tetikleyici: string; gunOnce: number; aktif: boolean;
  template: { ad: string };
};

export default function SmsRulesPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [triggerResult, setTriggerResult] = useState<string | null>(null);
  const [triggering, setTriggering] = useState(false);

  const fetchData = () => {
    setLoading(true);
    fetch("/api/sms/kurallar").then((r) => r.json()).then((d) => { setRules(d); setLoading(false); });
  };
  useEffect(() => { fetchData(); }, []);

  const toggleActive = async (rule: Rule) => {
    await fetch(`/api/sms/kurallar/${rule.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...rule, templateId: undefined, aktif: !rule.aktif }),
    });
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu kuralı silmek istediğinize emin misiniz?")) return;
    await fetch(`/api/sms/kurallar/${id}`, { method: "DELETE" });
    fetchData();
  };

  const runTrigger = async () => {
    setTriggering(true);
    setTriggerResult(null);
    const res = await fetch("/api/sms/tetikle", { method: "POST" });
    const data = await res.json();
    setTriggering(false);
    setTriggerResult(`${data.olusturulan} SMS kuyruğa eklendi.`);
  };

  return (
    <div>
      <PageHeader title="Otomatik SMS Kuralları" breadcrumbs={[{ label: "SMS", href: "/sms" }, { label: "Kurallar" }]}>
        {(role === "admin" || role === "manager") && (
          <div className="flex gap-2">
            <button onClick={runTrigger} disabled={triggering}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50">
              <Play className="h-4 w-4" /> {triggering ? "Çalışıyor..." : "Kuralları Şimdi Çalıştır"}
            </button>
            <Link href="/sms/kurallar/yeni" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
              <Plus className="h-4 w-4" /> Yeni Kural
            </Link>
          </div>
        )}
      </PageHeader>

      {triggerResult && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-3 mb-4 text-green-800 text-sm">{triggerResult}</div>
      )}

      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-border p-6"><div className="h-12 animate-pulse rounded bg-muted" /></div>
          ))
        ) : rules.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">Henüz otomatik kural oluşturulmamış</div>
        ) : (
          rules.map((rule) => {
            const trigger = SMS_TRIGGER_TYPES.find((t) => t.value === rule.tetikleyici);
            return (
              <div key={rule.id} className={`rounded-lg border p-5 flex items-center justify-between ${rule.aktif ? "border-border" : "border-border bg-muted/30 opacity-60"}`}>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold">{rule.ad}</h3>
                    <StatusBadge label={trigger?.label || rule.tetikleyici} className="bg-purple-100 text-purple-800" />
                    <StatusBadge label={rule.aktif ? "Aktif" : "Pasif"} className={rule.aktif ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Şablon: <span className="font-medium">{rule.template.ad}</span> &middot; {rule.gunOnce} gün önce tetiklenir
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {(role === "admin" || role === "manager") && (
                    <button onClick={() => toggleActive(rule)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${rule.aktif ? "bg-yellow-50 text-yellow-700 hover:bg-yellow-100" : "bg-green-50 text-green-700 hover:bg-green-100"}`}>
                      {rule.aktif ? "Durdur" : "Aktifleştir"}
                    </button>
                  )}
                  {role === "admin" && (
                    <button onClick={() => handleDelete(rule.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-red-50">
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
