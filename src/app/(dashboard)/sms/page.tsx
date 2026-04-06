"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { SMS_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { MessageSquare, Send, Clock, CheckCircle, XCircle } from "lucide-react";

type SmsLogRow = {
  id: string;
  telefon: string;
  mesaj: string;
  durum: string;
  tip: string;
  createdAt: string;
  customer: { ad: string | null; soyad: string | null; firmaAdi: string | null; tip: string } | null;
  template: { ad: string } | null;
};

export default function SmsOverviewPage() {
  const [logs, setLogs] = useState<SmsLogRow[]>([]);
  const [stats, setStats] = useState({ bekliyor: 0, gonderildi: 0, basarisiz: 0, toplam: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sms/gecmis?limit=10")
      .then((r) => r.json())
      .then((json) => {
        setLogs(json.data);
        setLoading(false);
      });
    // İstatistikleri ayrı çek
    Promise.all([
      fetch("/api/sms/gecmis?durum=bekliyor&limit=0").then((r) => r.json()),
      fetch("/api/sms/gecmis?durum=gonderildi&limit=0").then((r) => r.json()),
      fetch("/api/sms/gecmis?durum=basarisiz&limit=0").then((r) => r.json()),
      fetch("/api/sms/gecmis?limit=0").then((r) => r.json()),
    ]).then(([b, g, f, t]) => {
      setStats({ bekliyor: b.total, gonderildi: g.total, basarisiz: f.total, toplam: t.total });
    });
  }, []);

  const customerName = (c: SmsLogRow["customer"]) =>
    c ? (c.tip === "kurumsal" ? c.firmaAdi : `${c.ad} ${c.soyad}`) : "-";

  return (
    <div>
      <PageHeader title="SMS Bildirimleri" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "SMS" }]}>
        <Link href="/sms/gonder" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
          <Send className="h-4 w-4" /> SMS Gönder
        </Link>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Toplam SMS", value: stats.toplam, icon: MessageSquare, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Bekleyen", value: stats.bekliyor, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50" },
          { label: "Gönderilen", value: stats.gonderildi, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
          { label: "Başarısız", value: stats.basarisiz, icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
        ].map((card) => (
          <div key={card.label} className="rounded-lg border border-border p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{card.label}</span>
              <div className={`rounded-lg p-2 ${card.bg}`}><card.icon className={`h-4 w-4 ${card.color}`} /></div>
            </div>
            <div className={`text-2xl font-bold ${card.color}`}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { href: "/sms/gonder", label: "Tekli SMS Gönder", icon: Send },
          { href: "/sms/toplu-gonder", label: "Toplu SMS Gönder", icon: MessageSquare },
          { href: "/sms/sablonlar", label: "SMS Şablonları", icon: MessageSquare },
          { href: "/sms/kurallar", label: "Otomatik Kurallar", icon: Clock },
        ].map((link) => (
          <Link key={link.href} href={link.href} className="rounded-lg border border-border p-4 hover:bg-muted/50 transition-colors flex items-center gap-3">
            <link.icon className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">{link.label}</span>
          </Link>
        ))}
      </div>

      {/* Son Gönderimler */}
      <h2 className="text-lg font-semibold mb-3">Son Gönderimler</h2>
      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tarih</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Müşteri</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Telefon</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Mesaj</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tip</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Durum</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className="border-b"><td colSpan={6} className="px-4 py-3"><div className="h-4 w-full animate-pulse rounded bg-muted" /></td></tr>
              ))
            ) : logs.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Henüz SMS kaydı yok</td></tr>
            ) : (
              logs.map((log) => {
                const s = SMS_STATUS[log.durum as keyof typeof SMS_STATUS];
                return (
                  <tr key={log.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(log.createdAt)}</td>
                    <td className="px-4 py-3">{customerName(log.customer)}</td>
                    <td className="px-4 py-3 font-mono text-xs">{log.telefon}</td>
                    <td className="px-4 py-3 max-w-xs truncate">{log.mesaj}</td>
                    <td className="px-4 py-3 capitalize">{log.tip}</td>
                    <td className="px-4 py-3">{s ? <StatusBadge label={s.label} className={s.color} /> : log.durum}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {logs.length > 0 && (
        <div className="mt-2 text-right">
          <Link href="/sms/gecmis" className="text-sm text-primary hover:underline">Tüm geçmişi gör &rarr;</Link>
        </div>
      )}
    </div>
  );
}
