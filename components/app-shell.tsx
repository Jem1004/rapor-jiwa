"use client";

import { useTransition, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PenLine,
  Printer,
  School,
  Users,
  UserCog,
  Settings,
  LogOut,
  Loader2,
  Menu,
  ChevronDown,
  Calendar,
  BookOpen,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { keluar } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

const ICONS = {
  dashboard: LayoutDashboard,
  pengisian: PenLine,
  cetak: Printer,
  rekap: BookOpen,
  kelas: School,
  siswa: Users,
  guru: UserCog,
  pengaturan: Settings,
} as const;

export type NavItem = {
  href: string;
  label: string;
  icon: keyof typeof ICONS;
};

function inisial(nama: string) {
  return nama
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function SidebarContent({
  nav,
  namaSekolah,
  logoUrl,
  pathname,
  onItemClick,
}: {
  nav: NavItem[];
  namaSekolah: string;
  logoUrl: string | null;
  pathname: string;
  onItemClick?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-card" data-app-chrome>
      {/* 1. Brand */}
      <div className="flex h-[56px] items-center gap-2.5 px-4 border-b border-slate-100/80 shrink-0">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoUrl}
            alt=""
            className="h-7 w-7 rounded-md object-contain grayscale"
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#B2F042] text-[#111827] text-[11px] font-extrabold shrink-0 font-mono">
            RJ
          </span>
        )}
        <div className="flex flex-col min-w-0 leading-tight">
          <span className="text-[13px] font-bold text-foreground tracking-wide truncate">
            RAPOR JIWA
          </span>
          <span className="text-[10px] font-semibold text-muted-foreground truncate uppercase tracking-wider">
            {namaSekolah || "Catatan Perhatian Guru Untuk Siswanya"}
          </span>
        </div>
      </div>

      {/* 2. Navigasi */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1.5">
          {nav.map((item) => {
            const Icon = ICONS[item.icon];
            const active =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onItemClick}
                  className={cn(
                    "flex h-10 items-center gap-2.5 px-3 text-xs font-semibold tracking-wide transition-all rounded-lg",
                    active
                      ? "bg-accent text-accent-foreground font-bold"
                      : "text-slate-500 hover:text-accent-foreground hover:bg-accent/40"
                  )}
                >
                  <Icon className={cn("h-4.5 w-4.5 shrink-0 transition-transform", active ? "text-accent-foreground scale-105" : "text-slate-400")} />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function getBreadcrumbs(pathname: string, role: string) {
  const grup = role === "admin" ? "Admin" : "Wali Kelas";
  if (pathname === "/dashboard") return ["Dashboard", "Ringkasan"];
  if (pathname === "/pengisian") return [grup, "Pengisian Rapor"];
  if (pathname === "/cetak") return [grup, "Cetak Rapor"];
  if (pathname === "/rekap") return [grup, "Rekap Semester"];
  if (pathname === "/admin/guru") return ["Admin", "Data Guru"];
  if (pathname === "/admin/kelas") return ["Admin", "Data Kelas"];
  if (pathname === "/admin/siswa") return ["Admin", "Data Siswa"];
  if (pathname === "/admin/pengaturan") return ["Admin", "Pengaturan"];
  if (pathname.startsWith("/siswa/")) return [grup, "Riwayat Siswa"];
  return ["Menu"];
}

export function AppShell({
  user,
  nav,
  namaSekolah,
  logoUrl,
  children,
}: {
  user: { nama: string; role: string };
  nav: NavItem[];
  namaSekolah: string;
  logoUrl: string | null;
  children: React.ReactNode;
}) {
  const [dateString, setDateString] = useState("");
  const pathname = usePathname();
  const [keluarPending, startKeluar] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    setDateString(
      new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  function handleKeluar() {
    startKeluar(async () => {
      await keluar();
    });
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar Desktop (Fixed) */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[232px] border-r border-border bg-card lg:block" data-app-chrome>
        <SidebarContent
          nav={nav}
          namaSekolah={namaSekolah}
          logoUrl={logoUrl}
          pathname={pathname}
        />
      </aside>

      {/* Content Wrapper */}
      <div className="lg:pl-[232px] flex flex-col min-h-screen">
        {/* Pinned Top Header (Desktop & Mobile) - Sleek Glassmorphism Floating Design */}
        <header
          data-app-chrome
          className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-slate-100/80 bg-white/85 backdrop-blur-md px-4 sm:px-6 lg:px-8 shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.015)]"
        >
          {/* Left side: Mobile Trigger & Sleek Breadcrumbs */}
          <div className="flex items-center gap-3">
            {/* Hamburger button on mobile */}
            <div className="lg:hidden">
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 rounded-md text-slate-500"
                    />
                  }
                >
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Menu</span>
                </SheetTrigger>
                <SheetContent side="left" className="w-[232px] p-0" showCloseButton={false}>
                  <SidebarContent
                    nav={nav}
                    namaSekolah={namaSekolah}
                    logoUrl={logoUrl}
                    pathname={pathname}
                    onItemClick={() => setSheetOpen(false)}
                  />
                </SheetContent>
              </Sheet>
            </div>
            
            {/* Structured Page Path (Breadcrumbs) */}
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              {getBreadcrumbs(pathname, user.role).map((crumb, idx, arr) => (
                <div key={crumb} className="flex items-center gap-1.5">
                  {idx > 0 && <span className="text-slate-300 font-normal">/</span>}
                  <span
                    className={
                      idx === arr.length - 1
                        ? "text-slate-800 font-bold"
                        : "text-slate-400"
                    }
                  >
                    {crumb}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right side: Dynamic Calendar Badge & Profile Card */}
          <div className="flex items-center gap-3.5">
            {/* Dynamic Calendar Badge (Mock/Aesthetic but functional) */}
            {dateString && (
              <div className="hidden items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50/50 px-2.5 py-1.5 text-slate-500 md:flex text-[11px] font-bold">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>{dateString}</span>
              </div>
            )}

            {/* Account profile block / dropdown trigger */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button className="flex items-center gap-2 text-left cursor-pointer outline-none border border-slate-100 hover:border-slate-200/80 bg-white hover:bg-slate-50/80 p-1.5 rounded-xl transition-all shadow-none">
                    <Avatar className="h-7 w-7 rounded-full border border-slate-100 shadow-none">
                      <AvatarFallback className="bg-slate-100 text-slate-800 text-[10px] font-extrabold rounded-full">
                        {inisial(user.nama)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden flex-col leading-none sm:flex pr-1">
                      <span className="text-[11px] font-extrabold text-slate-800">
                        {user.nama}
                      </span>
                      <span className="text-[9px] font-semibold text-slate-400 mt-0.5 uppercase tracking-wider">
                        {user.role === "admin" ? "Administrator" : "Wali Kelas"}
                      </span>
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:inline" />
                  </button>
                }
              />
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-3 py-2 border-b border-slate-50">
                  <p className="text-xs font-bold text-slate-800">{user.nama}</p>
                  <p className="text-[10px] font-semibold text-slate-400 mt-0.5 uppercase tracking-wide">
                    {user.role === "admin" ? "Administrator" : "Wali Kelas"}
                  </p>
                </div>
                <DropdownMenuItem
                  onClick={handleKeluar}
                  disabled={keluarPending}
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer text-xs"
                >
                  {keluarPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5 mr-1.5" />
                  )}
                  Keluar Sesi
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content Layout */}
        <main className="mx-auto w-full max-w-[1440px] px-6 py-8 lg:px-10 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
