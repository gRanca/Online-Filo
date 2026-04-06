"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { formatTL, formatDate } from "@/lib/format";
import { Plus } from "lucide-react";
import { useSession } from "next-auth/react";

type ExpenseRow = {
  id: string;
  kategori: string;
  tutar: number;
  tarih: string;
  aciklama: string | null;
  belgeNo: string | null;
  vehicle: { plaka: string; marka: string; model: string } | null;
};

const columns: ColumnDef<ExpenseRow, unknown>[] = [
  { accessorKey: "tarih", header: "Tarih", cell: ({ row }) => formatDate(row.original.tarih) },
  { accessorKey: "kategori", header: "Kategori", cell: ({ row }) => EXPENSE_CATEGORIES.find((c) => c.value === row.original.kategori)?.label || row.original.kategori },
  { id: "arac", header: "Araç", cell: ({ row }) => row.original.vehicle ? `${row.original.vehicle.plaka}` : "-" },
  { accessorKey: "aciklama", header: "Açıklama", cell: ({ row }) => row.original.aciklama || "-" },
  { accessorKey: "belgeNo", header: "Belge No", cell: ({ row }) => row.original.belgeNo || "-" },
  { accessorKey: "tutar", header: "Tutar", cell: ({ row }) => <span className="font-medium text-red-600">{formatTL(row.original.tutar)}</span> },
];

export default function ExpensesPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const searchParams = useSearchParams();
  const [data, setData] = useState<ExpenseRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/finans/giderler?${searchParams}`)
      .then((r) => r.json())
      .then((json) => { setData(json.data); setTotal(json.total); setPage(json.page); setTotalPages(json.totalPages); setLoading(false); });
  }, [searchParams]);

  return (
    <div>
      <PageHeader title="Giderler" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Finans", href: "/finans" }, { label: "Giderler" }]}>
        {(role === "admin" || role === "manager") && (
          <Link href="/finans/giderler/yeni" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            <Plus className="h-4 w-4" /> Yeni Gider
          </Link>
        )}
      </PageHeader>
      <DataTable columns={columns} data={data} total={total} page={page} totalPages={totalPages} isLoading={loading} searchPlaceholder="Açıklama, belge no veya plaka ara..." />
    </div>
  );
}
