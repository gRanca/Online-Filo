"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/sifremi-unuttum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSent(true);
      } else {
        const data = await res.json();
        setError(data.error || "Bir hata oluştu");
      }
    } catch {
      setError("Bağlantı hatası");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-[#1a1a2e] rounded-xl px-6 py-4 mb-3">
            <Image src="/img/logo.png" alt="Online Filo" width={152} height={24} className="h-6 w-auto" priority />
          </div>
          <h1 className="text-xl font-bold">Şifremi Unuttum</h1>
          <p className="text-sm text-muted-foreground text-center mt-1">
            Kayıtlı email adresinizi girin, yeni şifre gönderilecektir.
          </p>
        </div>

        {sent ? (
          <div className="text-center space-y-4">
            <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-700">
              Eğer bu email adresi sistemde kayıtlıysa, yeni şifre gönderildi. Lütfen email kutunuzu kontrol edin.
            </div>
            <p className="text-xs text-muted-foreground">
              Geçici şifre ile giriş yaptığınızda yeni bir şifre belirlemeniz istenecektir.
            </p>
            <Link href="/giris" className="inline-block text-sm text-primary hover:underline">
              Giriş sayfasına dön
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="ornek@filo.com"
              />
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
              {loading ? "Gönderiliyor..." : "Şifre Sıfırla"}
            </button>

            <div className="text-center">
              <Link href="/giris" className="text-sm text-muted-foreground hover:text-primary">
                Giriş sayfasına dön
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
