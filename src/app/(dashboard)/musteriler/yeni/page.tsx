"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/layout/page-header";
import { CustomerForm } from "@/components/forms/customer-form";

export default function NewCustomerPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const router = useRouter();

  useEffect(() => {
    if (role === "operator") {
      router.push("/musteriler");
    }
  }, [role, router]);

  if (role === "operator") return null;

  return (
    <div>
      <PageHeader title="Yeni Müşteri" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Müşteriler", href: "/musteriler" }, { label: "Yeni Müşteri" }]} />
      <CustomerForm />
    </div>
  );
}
