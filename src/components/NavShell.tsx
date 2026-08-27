"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import LogoutButton from "./LogoutButton";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: "🏠" },
  { href: "/clients", label: "Clients", icon: "👥" },
  { href: "/leads", label: "Leads", icon: "📋" },
  { href: "/followups", label: "Follow-ups", icon: "🔔" },
  { href: "/reports", label: "Reports", icon: "📈" },
  { href: "/search", label: "Search", icon: "🔍" },
] as const;

// Bottom nav only has room for a handful of icons; the rest live in the drawer.
const BOTTOM_NAV_ITEMS = NAV_ITEMS.slice(0, 5);

export default function NavShell({
  children,
  userLabel,
  isAdmin,
}: {
  children: React.ReactNode;
  userLabel: string;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white p-4 md:flex md:flex-col">
        <div className="mb-6">
          <p className="text-lg font-bold text-slate-900">Advisor Pro</p>
          <p className="text-xs text-slate-500">{userLabel}</p>
        </div>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
          {isAdmin && <NavLink item={{ href: "/users", label: "Users", icon: "⚙️" }} pathname={pathname} />}
          <NavLink item={{ href: "/profile", label: "Profile", icon: "👤" }} pathname={pathname} />
        </nav>
        <div className="mt-auto pt-4">
          <LogoutButton />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setDrawerOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-700 active:bg-slate-100"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" />
            <line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" />
            <line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" />
          </svg>
        </button>
        <p className="text-base font-bold text-slate-900">Advisor Pro</p>
        <Link href="/profile" className="text-sm text-slate-600">
          {userLabel}
        </Link>
      </header>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-30 md:hidden">
          <button
            aria-label="Close menu"
            className="absolute inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[80vw] flex-col bg-white p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-lg font-bold text-slate-900">Advisor Pro</p>
                <p className="text-xs text-slate-500">{userLabel}</p>
              </div>
              <button
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 active:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.href} item={item} pathname={pathname} onNavigate={() => setDrawerOpen(false)} />
              ))}
              {isAdmin && (
                <NavLink
                  item={{ href: "/users", label: "Users", icon: "⚙️" }}
                  pathname={pathname}
                  onNavigate={() => setDrawerOpen(false)}
                />
              )}
              <NavLink
                item={{ href: "/profile", label: "Profile", icon: "👤" }}
                pathname={pathname}
                onNavigate={() => setDrawerOpen(false)}
              />
            </nav>
            <div className="border-t border-slate-200 pt-4">
              <LogoutButton />
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto pb-20 md:pb-6">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-slate-200 bg-white md:hidden">
        {BOTTOM_NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${
              pathname.startsWith(item.href) ? "text-indigo-600" : "text-slate-500"
            }`}
          >
            <span className="text-lg leading-none">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function NavLink({
  item,
  pathname,
  onNavigate,
}: {
  item: { href: string; label: string; icon: string };
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={`rounded-lg px-3 py-2 text-sm font-medium ${
        pathname.startsWith(item.href) ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
      }`}
    >
      {item.icon} {item.label}
    </Link>
  );
}
