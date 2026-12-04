import { Suspense, useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Quote,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/utils";
import { Logo } from "../../components/layout/Header";
import { useSettings } from "../../context/SettingsContext";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/inquiries", label: "Inquiries", icon: MessageSquare },
  { to: "/admin/services", label: "Services", icon: Sparkles },
  { to: "/admin/projects", label: "Portfolio", icon: FolderKanban },
  { to: "/admin/blog", label: "Blog", icon: FileText },
  { to: "/admin/testimonials", label: "Testimonials", icon: Quote },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminLayout() {
  const { user, initializing, logout } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!initializing && !user) {
      navigate("/admin/login", { replace: true, state: { from: location.pathname } });
    }
  }, [user, initializing, navigate, location.pathname]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted">
        <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        Restoring session…
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const onSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      navigate("/admin/login", { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const roleLabel = user.role === "SUPER_ADMIN" ? "Super admin" : "Admin";

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Logo name={settings.companyName} />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1.5 text-muted hover:bg-white/5 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                isActive
                  ? "bg-primary/15 text-white ring-1 ring-inset ring-primary/25"
                  : "text-muted hover:bg-white/5 hover:text-white",
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
        <div className="pt-2">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/60">Content</p>
          <NavLink
            to="/admin/blog/categories"
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                isActive ? "bg-primary/15 text-white ring-1 ring-inset ring-primary/25" : "text-muted hover:bg-white/5 hover:text-white",
              )
            }
          >
            <BriefcaseBusiness className="h-4 w-4" />
            Blog categories
          </NavLink>
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-muted transition hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View website
        </a>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <p className="truncate text-sm font-semibold text-white">{user.fullName}</p>
          <p className="truncate text-[11px] text-muted">
            {user.email} · {roleLabel}
          </p>
          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-red-300 transition hover:text-red-200 disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" /> {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 bg-surface/60 backdrop-blur-xl lg:block">
        {sidebar}
      </aside>

      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 bg-black/60 lg:hidden"
            aria-label="Close menu overlay"
            onClick={() => setOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-40 w-72 border-r border-white/10 bg-surface lg:hidden">{sidebar}</aside>
        </>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-ink/85 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-white lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="hidden text-xs text-muted lg:block">
            {settings.companyName} · Content management
          </p>
          <div className="ml-auto flex items-center gap-2">
            <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              {roleLabel}
            </span>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-24 text-sm text-muted">
                <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
                Loading…
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
