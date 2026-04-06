"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);

    const result = await signIn("credentials", {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      redirect: false,
    });

    if (result?.error) {
      const err = result.error;
      if (err.includes("ACCOUNT_LOCKED")) {
        setError("Hesabınız kilitlenmiştir. Lütfen sistem yöneticisine başvurun.");
      } else if (err.includes("ACCOUNT_INACTIVE")) {
        setError("Hesabınız devre dışı bırakılmıştır.");
      } else if (err.includes("INVALID_PASSWORD")) {
        const remaining = err.split(":")[1];
        setError(`Şifre hatalı. Kalan deneme hakkı: ${remaining}`);
      } else {
        setError("Email veya şifre hatalı.");
      }
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-[#1a1a2e] rounded-xl px-6 py-4 mb-3">
            <Image src="/img/logo.png" alt="Online Filo" width={152} height={24} className="h-6 w-auto" priority />
          </div>
          <h1 className="text-xl font-bold">Online Filo Yönetim</h1>
          <p className="text-sm text-muted-foreground">Sisteme giriş yapın</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="admin@filo.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1">Şifre</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="••••••••"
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
            {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link href="/sifremi-unuttum" className="text-sm text-primary hover:underline">
            Şifremi Unuttum
          </Link>
        </div>
      </div>
    </div>
  );
}
