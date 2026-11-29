"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, BookOpen, Orbit, FileCheck2, SlidersHorizontal, Briefcase, Users, KanbanSquare, Wallet,
  Building2, FilePlus2, Sparkles, ClipboardCheck, Search, Bell, ShieldCheck,
  Gauge, Scale, ScrollText, Library, CreditCard, Timer, Earth,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Avatar } from "./ui";

const STUDENT_NAV = [
  { href: "/student", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/student/learn", label: "مسار التعلّم", icon: BookOpen },
  { href: "/student/study-room", label: "غرفة الدراسة", icon: Timer },
  { href: "/student/study-world", label: "ذاكر حول العالم", icon: Earth },
  { href: "/student/readiness", label: "مؤشر الجاهزية", icon: Orbit },
  { href: "/student/profile", label: "ملف المهارات", icon: FileCheck2 },
  { href: "/student/simulate", label: "محاكاة: ماذا لو؟", icon: SlidersHorizontal },
  { href: "/student/market", label: "سوق المشاريع", icon: Briefcase },
  { href: "/student/team", label: "فريقي", icon: Users },
  { href: "/student/workspace", label: "مساحة المشروع", icon: KanbanSquare },
  { href: "/student/earnings", label: "الأرباح", icon: Wallet },
  { href: "/student/subscription", label: "الاشتراك", icon: CreditCard },
];

const COMPANY_NAV = [
  { href: "/company", label: "لوحة الشركة", icon: Building2 },
  { href: "/company/post", label: "انشر مشروعًا", icon: FilePlus2 },
  { href: "/company/matches", label: "المطابقة الذكية", icon: Sparkles },
  { href: "/company/review", label: "مراجعة التسليم", icon: ClipboardCheck },
];

const ADMIN_NAV = [
  { href: "/admin", label: "لوحة المحاكاة", icon: Gauge },
  { href: "/admin/weights", label: "أوزان التقييم", icon: Scale },
  { href: "/admin/ai-logs", label: "سجلات المساعد", icon: ScrollText },
  { href: "/admin/content", label: "المسارات والمستخدمون", icon: Library },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const role = path.startsWith("/company") ? "company" : path.startsWith("/admin") ? "admin" : "student";
  const nav = role === "company" ? COMPANY_NAV : role === "admin" ? ADMIN_NAV : STUDENT_NAV;
  const active = (href: string) => (["/student", "/company", "/admin"].includes(href) ? path === href : path.startsWith(href));
  const ROLES = [
    { id: "student", href: "/student", label: "طالب" },
    { id: "company", href: "/company", label: "شركة" },
    { id: "admin", href: "/admin", label: "مشرف" },
  ];
  const who = {
    student: { i: "س", c: "#4F46E5", n: "سارة الحربي", d: "طالبة · تحليل البيانات" },
    company: { i: "ن", c: "#0f766e", n: "نخلة للتجزئة", d: "شركة · 4 فروع" },
    admin: { i: "م", c: "#7c3aed", n: "منى السالم", d: "مشرفة المنصة" },
  }[role];

  return (
    <div className="flex min-h-dvh">
      {/* Sidebar (right side in RTL) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-l border-line bg-surface lg:flex">
        <div className="flex h-16 items-center px-5">
          <Logo />
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {nav.map((n) => {
            const on = active(n.href);
            return (
              <Link key={n.href} href={n.href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] transition",
                  on ? "bg-primary-soft font-semibold text-primary-ink" : "text-muted hover:bg-surface-2 hover:text-ink",
                )}>
                <n.icon className={cn("size-[18px]", on ? "text-primary" : "text-faint group-hover:text-muted")} strokeWidth={1.75} />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="m-3 rounded-2xl border border-line bg-surface-2 p-4">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
            <ShieldCheck className="size-4 text-evidence" /> {role === "company" ? "بيانات مشاريعك محمية" : role === "admin" ? "بيئة محاكاة" : "ملفك مبني من الأدلة"}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {role === "company" ? "لا يرى الطلاب التفاصيل الحساسة إلا بعد قبولهم في المشروع." : role === "admin" ? "كل البيانات هنا اصطناعية، وتعديل الأوزان لا يغيّر ملفات الطلاب قبل الاعتماد." : "كل نسبة تُفتح على الأدلة التي بُنيت منها، ومن قيّمها."}
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-line bg-surface/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 md:px-8">
            <div className="lg:hidden"><Logo compact /></div>
            <div className="relative hidden max-w-md flex-1 md:block">
              <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <input placeholder="ابحث عن مهارة أو مشروع أو دليل…" aria-label="بحث"
                className="h-10 w-full rounded-xl border border-line bg-surface-2 pr-9 pl-14 text-sm text-ink placeholder:text-faint focus:border-primary focus:outline-none" />
              <kbd className="ltr absolute left-3 top-1/2 -translate-y-1/2 rounded-md border border-line bg-surface px-1.5 text-[11px] text-faint">Ctrl K</kbd>
            </div>
            <div className="flex-1 md:hidden" />
            <div className="flex items-center rounded-xl border border-line bg-surface-2 p-1 text-[13px]" role="tablist" aria-label="نوع الحساب (للعرض التجريبي)">
              {ROLES.map((r) => (
                <Link key={r.id} href={r.href} className={cn("rounded-lg px-3 py-1.5 transition", role === r.id ? "bg-surface font-semibold text-ink shadow-soft" : "text-muted")}>{r.label}</Link>
              ))}
            </div>
            <ThemeToggle />
            <button aria-label="الإشعارات" className="relative grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink">
              <Bell className="size-[18px]" />
              <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-risk ring-2 ring-surface" />
            </button>
            <div className="hidden items-center gap-2.5 md:flex">
              <Avatar initials={who.i} color={who.c} />
              <div className="leading-tight">
                <div className="text-[13px] font-semibold text-ink">{who.n}</div>
                <div className="text-[11px] text-muted">{who.d}</div>
              </div>
            </div>
          </div>
          {/* Mobile nav */}
          <nav className="flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
            {nav.map((n) => (
              <Link key={n.href} href={n.href}
                className={cn("flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px]", active(n.href) ? "bg-primary-soft font-semibold text-primary-ink" : "text-muted")}>
                <n.icon className="size-4" /> {n.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
