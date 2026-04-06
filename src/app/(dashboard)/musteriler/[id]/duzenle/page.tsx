"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/layout/page-header";
import { CustomerForm } from "@/components/forms/customer-form";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

export default function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const router = useRouter();
  const [customer, setCustomer] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (role === "operator") {
      router.push(`/musteriler/${id}`);
    }
  }, [role, router, id]);

  useEffect(() => {
    fetch(`/api/musteriler/${id}`)
      .then((r) => r.json())
      .then((d) => { setCustomer(d); setLoading(false); });
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  if (!customer) return <div className="text-center py-20 text-muted-foreground">Müşteri bulunamadı</div>;
  if (role === "operator") return null;

  const name = customer.tip === "kurumsal" ? customer.firmaAdi : `${customer.ad} ${customer.soyad}`;

  return (
    <div>
      <PageHeader title={`${name} - Düzenle`} breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Müşteriler", href: "/musteriler" }, { label: name as string, href: `/musteriler/${id}` }, { label: "Düzenle" }]} />
      <CustomerForm initialData={customer as never} isEdit />
    </div>
  );
}
