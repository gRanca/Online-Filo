"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { formatTL } from "@/lib/format";

type Customer = {
  id: string;
  tip: string;
  ad: string | null;
  soyad: string | null;
  firmaAdi: string | null;
  telefon: string;
};

export default function CariPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [balances, setBalances] = useState<Record<string, { borc: number; alacak: number; bakiye: number }>>({});

  useEffect(() => {
    fetch("/api/musteriler?limit=100")
      .then((r) => r.json())
      .then(async (json) => {
        setCustomers(json.data || []);
        const bals: Record<string, { borc: number; alacak: number; bakiye: number }> = {};
        for (const c of json.data || []) {
          const res = await fetch(`/api/musteriler/${c.id}/cari`);
          const data = await res.json();
          bals[c.id] = { borc: data.borc, alacak: data.alacak, bakiye: data.bakiye };
        }
        setBalances(bals);
        setLoading(false);
      });
  }, []);

  const customerName = (c: Customer) => c.tip === "kurumsal" ? c.firmaAdi : `${c.ad} ${c.soyad}`;

  return (
    <div>
      <PageHeader title="Cari Hesaplar" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Finans", href: "/finans" }, { label: "Cari Hesaplar" }]} />

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Müşteri</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Telefon</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Borç</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Alacak</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Bakiye</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground"></th>
          </tr></thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b"><td colSpan={6} className="px-4 py-3"><div className="h-4 w-full animate-pulse rounded bg-muted" /></td></tr>
              ))
            ) : (
              customers.filter((c) => balances[c.id] && (balances[c.id].borc > 0 || balances[c.id].alacak > 0)).map((c) => {
                const b = balances[c.id] || { borc: 0, alacak: 0, bakiye: 0 };
                return (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{customerName(c)}</td>
                    <td className="px-4 py-3">{c.telefon}</td>
                    <td className="px-4 py-3 text-right text-red-600">{formatTL(b.borc)}</td>
                    <td className="px-4 py-3 text-right text-green-600">{formatTL(b.alacak)}</td>
                    <td className={`px-4 py-3 text-right font-bold ${b.bakiye >= 0 ? "text-green-600" : "text-red-600"}`}>{formatTL(b.bakiye)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/finans/cari/${c.id}`} className="text-primary hover:underline text-xs">Ekstre</Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
