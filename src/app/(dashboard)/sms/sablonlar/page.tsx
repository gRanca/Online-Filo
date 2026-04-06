"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { SMS_TEMPLATE_CATEGORIES } from "@/lib/constants";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useSession } from "next-auth/react";

type Template = { id: string; ad: string; icerik: string; kategori: string; aktif: boolean };

export default function SmsTemplatesPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    fetch("/api/sms/sablonlar?limit=100").then((r) => r.json()).then((j) => { setTemplates(j.data); setLoading(false); });
  };
  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Bu şablonu silmek istediğinize emin misiniz?")) return;
    await fetch(`/api/sms/sablonlar/${id}`, { method: "DELETE" });
    fetchData();
  };

  return (
    <div>
      <PageHeader title="SMS Şablonları" breadcrumbs={[{ label: "SMS", href: "/sms" }, { label: "Şablonlar" }]}>
        {(role === "admin" || role === "manager") && (
          <Link href="/sms/sablonlar/yeni" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            <Plus className="h-4 w-4" /> Yeni Şablon
          </Link>
        )}
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-border p-6"><div className="h-20 animate-pulse rounded bg-muted" /></div>
          ))
        ) : templates.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-muted-foreground">Henüz şablon oluşturulmamış</div>
        ) : (
          templates.map((t) => {
            const cat = SMS_TEMPLATE_CATEGORIES.find((c) => c.value === t.kategori);
            return (
              <div key={t.id} className="rounded-lg border border-border p-5 hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{t.ad}</h3>
                    <StatusBadge label={cat?.label || t.kategori} className="bg-blue-100 text-blue-800" />
                    {!t.aktif && <StatusBadge label="Pasif" className="bg-gray-100 text-gray-800" />}
                  </div>
                  <div className="flex items-center gap-1">
                    {(role === "admin" || role === "manager") && (
                      <Link href={`/sms/sablonlar/${t.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted"><Pencil className="h-4 w-4 text-muted-foreground" /></Link>
                    )}
                    {role === "admin" && (
                      <button onClick={() => handleDelete(t.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-500" /></button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground bg-muted/50 rounded-md p-3 font-mono">{t.icerik}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
