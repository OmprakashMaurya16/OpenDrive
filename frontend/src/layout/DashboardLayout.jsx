import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Upload,
  FolderOpen,
  CreditCard,
  Receipt,
  Zap,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";
import UserProfile from "../components/dashboard/UserProfile";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { label: "Dashboard",    icon: LayoutDashboard, path: "/dashboard" },
  { label: "Upload",       icon: Upload,           path: "/upload" },
  { label: "My Files",     icon: FolderOpen,       path: "/my-files" },
  { label: "Subscription", icon: CreditCard,       path: "/subscriptions" },
  { label: "Transactions", icon: Receipt,           path: "/transactions" },
];

function SidebarNav({ onLinkClick }) {
  const location = useLocation();
  return (
    <nav className="flex-1 px-3 py-5 overflow-y-auto flex flex-col gap-0.5">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-text-faint px-3 mb-2 opacity-60">
        Menu
      </p>
      {navItems.map(({ label, icon: Icon, path }) => {
        const active = location.pathname === path;
        return (
          <Link
            key={path}
            to={path}
            onClick={onLinkClick}
            className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              active
                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                : "text-text-muted hover:text-text-base hover:bg-bg-hover border border-transparent"
            }`}
          >
            {active && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-blue-500 rounded-full" />
            )}
            <span
              className={`flex items-center justify-center w-7 h-7 rounded-lg shrink-0 transition-all ${
                active
                  ? "bg-blue-500/15 text-blue-400"
                  : "text-text-faint group-hover:text-text-muted group-hover:bg-bg-hover"
              }`}
            >
              <Icon size={15} />
            </span>
            <span className="leading-none flex-1 tracking-tight">{label}</span>
            {active ? (
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
            ) : (
              <ChevronRight
                size={13}
                className="shrink-0 opacity-0 group-hover:opacity-40 transition-opacity text-text-faint"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter() {
  const { credits, plan } = useAuth();
  return (
    <div className="px-4 py-4 border-t border-border-base shrink-0 flex flex-col gap-3">
      <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-bg-hover border border-border-base">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-500/12 shrink-0">
          <Zap size={13} className="text-blue-400" />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-text-faint opacity-60 leading-none mb-0.5">
            Credits
          </span>
          <span className="text-sm font-bold text-text-base leading-none">
            {credits.toLocaleString()}
          </span>
        </div>
        {plan && (
          <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full shrink-0">
            {plan}
          </span>
        )}
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, credits, plan } = useAuth();

  const currentPage = navItems.find((n) => n.path === location.pathname)?.label ?? "Dashboard";

  return (
    <div className="flex h-screen bg-bg-base text-text-base overflow-hidden">
      <aside className="hidden md:flex flex-col w-[240px] shrink-0 border-r border-border-base bg-bg-surface">
        <div className="h-16 flex items-center px-5 border-b border-border-base shrink-0">
          <Logo size="md" />
        </div>

        <SidebarNav />

        <SidebarFooter />
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[260px] flex flex-col bg-bg-surface border-r border-border-base transition-transform duration-300 ease-in-out md:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-border-base shrink-0">
          <Logo size="md" />
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-text-faint hover:text-text-base hover:bg-bg-hover transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <SidebarNav onLinkClick={() => setMobileOpen(false)} />

        <SidebarFooter />
      </aside>

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <header className="h-16 shrink-0 flex items-center justify-between px-4 sm:px-6 border-b border-border-base bg-bg-surface">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-xl text-text-faint hover:text-text-base hover:bg-bg-hover transition-colors"
            >
              <Menu size={20} />
            </button>
            <span className="text-sm font-semibold text-text-base">{currentPage}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <div className="w-px h-5 bg-border-base" />
            <UserProfile />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-bg-base">
          {children}
        </main>
      </div>
    </div>
  );
}
