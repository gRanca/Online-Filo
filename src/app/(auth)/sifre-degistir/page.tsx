"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";

export default function ChangePasswordPage() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [success, setSuccess] = useState(false);

  const mustChange = (session?.user as { mustChangePassword?: boolean })?.mustChangePassword;

  // Eğer zorunlu değiştirme değilse ve kullanıcı bu sayfaya gelirse, anasayfaya yönlendir
  useEffect(() => {
    if (session && !mustChange) {
      router.push("/");
    }
  }, [session, mustChange, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setFieldErrors({});

    const formData = new FormData(e.currentTarget);

    const res = await fetch("/api/auth/sifre-degistir", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: formData.get("currentPassword"),
        newPassword: formData.get("newPassword"),
        confirmPassword: formData.get("confirmPassword"),
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      if (data.error?.fieldErrors) {
        setFieldErrors(data.error.fieldErrors);
      } else if (data.error?.formErrors?.length) {
        setError(data.error.formErrors[0]);
      } else {
        setError(typeof data.error === "string" ? data.error : "Bir hata oluştu");
      }
      setLoading(false);
      return;
    }

    setSuccess(true);
    // Session'daki mustChangePassword flag'ini güncelle
    await update({ mustChangePassword: false });
    setTimeout(() => {
      router.push("/");
      router.refresh();
    }, 1500);
  }

  if (!session) return null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-[#1a1a2e] rounded-xl px-6 py-4 mb-3">
            <Image src="/img/logo.png" alt="Online Filo" width={152} height={24} className="h-6 w-auto" priority />
          </div>
          <h1 className="text-xl font-bold">Şifre Değiştir</h1>
          {mustChange && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-700 mt-3 text-center">
              Güvenliğiniz için yeni bir şifre belirlemeniz gerekmektedir.
            </div>
          )}
        </div>

        {success ? (
          <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-700 text-center">
            Şifreniz başarıyla değiştirildi. Yönlendiriliyorsunuz...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium mb-1">
                Mevcut Şifre
              </label>
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                required
                className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Geçici veya mevcut şifreniz"
              />
              {fieldErrors.currentPassword && (
                <p className="text-xs text-red-500 mt-1">{fieldErrors.currentPassword[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium mb-1">
                Yeni Şifre
              </label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                required
                className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="En az 8 karakter"
              />
              <p className="text-xs text-muted-foreground mt-1">
                En az 8 karakter, 1 büyük harf, 1 küçük harf, 1 rakam
              </p>
              {fieldErrors.newPassword && (
                <p className="text-xs text-red-500 mt-1">{fieldErrors.newPassword[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1">
                Yeni Şifre (Tekrar)
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Yeni şifrenizi tekrar girin"
              />
              {fieldErrors.confirmPassword && (
                <p className="text-xs text-red-500 mt-1">{fieldErrors.confirmPassword[0]}</p>
              )}
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {loading ? "Değiştiriliyor..." : "Şifreyi Değiştir"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
