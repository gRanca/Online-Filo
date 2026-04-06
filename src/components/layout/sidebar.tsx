"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Car,
  Users,
  FileText,
  Wallet,
  Wrench,
  BarChart3,
  Settings,
  CreditCard,
  Receipt,
  BookOpen,
  ChevronDown,
  CircleDot,
  MessageSquare,
  Send,
  History,
  Zap,
  MapPin,
} from "lucide-react";
import { useState } from "react";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard; roles?: string[] };

const mainNav: NavItem[] = [
  { href: "/", label: "Anasayfa", icon: LayoutDashboard },
  { href: "/araclar", label: "Araçlar", icon: Car },
  { href: "/arac-takip", label: "Araç Takip", icon: MapPin },
  { href: "/musteriler", label: "Müşteriler", icon: Users },
  { href: "/sozlesmeler", label: "Sözleşmeler", icon: FileText },
];

const finansNav: NavItem[] = [
  { href: "/finans", label: "Genel Bakış", icon: Wallet },
  { href: "/finans/odemeler", label: "Ödemeler", icon: CreditCard },
  { href: "/finans/giderler", label: "Giderler", icon: Receipt, roles: ["admin", "manager"] },
  { href: "/finans/cari", label: "Cari Hesaplar", icon: BookOpen },
];

const smsNav: NavItem[] = [
  { href: "/sms", label: "Genel Bakış", icon: MessageSquare },
  { href: "/sms/gonder", label: "SMS Gönder", icon: Send },
  { href: "/sms/toplu-gonder", label: "Toplu Gönder", icon: Users },
  { href: "/sms/gecmis", label: "Gönderim Geçmişi", icon: History },
  { href: "/sms/sablonlar", label: "Şablonlar", icon: FileText, roles: ["admin", "manager"] },
  { href: "/sms/kurallar", label: "Otomatik Kurallar", icon: Zap, roles: ["admin", "manager"] },
];

const otherNav: NavItem[] = [
  { href: "/bakim-hasar", label: "Bakım & Hasar", icon: Wrench },
  { href: "/lastik-degisim", label: "Lastik Değişim", icon: CircleDot },
  { href: "/raporlar", label: "Raporlar", icon: BarChart3, roles: ["admin", "manager"] },
  { href: "/ayarlar", label: "Ayarlar", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const [finansOpen, setFinansOpen] = useState(pathname.startsWith("/finans"));
  const [smsOpen, setSmsOpen] = useState(pathname.startsWith("/sms"));

  const canSee = (item: NavItem) => !item.roles || item.roles.includes(role);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const linkClass = (href: string) =>
    cn(
      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
      isActive(href)
        ? "bg-white/15 text-white"
        : "text-white/70 hover:bg-white/10 hover:text-white"
    );

  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-64 flex-col border-r border-border bg-[#1a1a2e]">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-6">
        <Image src="/img/logo.png" alt="Online Filo" width={152} height={24} className="h-6 w-auto" priority />
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {mainNav.filter(canSee).map((item) => (
          <Link key={item.href} href={item.href} className={linkClass(item.href)}>
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}

        <div className="pt-2">
          <button
            onClick={() => setFinansOpen(!finansOpen)}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              pathname.startsWith("/finans")
                ? "text-white font-medium"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            )}
          >
            <Wallet className="h-4 w-4" />
            Finans
            <ChevronDown
              className={cn("ml-auto h-4 w-4 transition-transform", finansOpen && "rotate-180")}
            />
          </button>
          {finansOpen && (
            <div className="ml-4 space-y-1 mt-1">
              {finansNav.filter(canSee).map((item) => (
                <Link key={item.href} href={item.href} className={linkClass(item.href)}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="pt-2">
          <button
            onClick={() => setSmsOpen(!smsOpen)}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              pathname.startsWith("/sms")
                ? "text-white font-medium"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            )}
          >
            <MessageSquare className="h-4 w-4" />
            SMS
            <ChevronDown
              className={cn("ml-auto h-4 w-4 transition-transform", smsOpen && "rotate-180")}
            />
          </button>
          {smsOpen && (
            <div className="ml-4 space-y-1 mt-1">
              {smsNav.filter(canSee).map((item) => (
                <Link key={item.href} href={item.href} className={linkClass(item.href)}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="pt-2 space-y-1">
          {otherNav.filter(canSee).map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(item.href)}>
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </aside>
  );
}
