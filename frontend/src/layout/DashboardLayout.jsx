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
} from "lucide-react";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";
import UserProfile from "../components/dashboard/UserProfile";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Upload", icon: Upload, path: "/upload" },
  { label: "My Files", icon: FolderOpen, path: "/my-files" },
  { label: "Subscription", icon: CreditCard, path: "/subscriptions" },
  { label: "Transactions", icon: Receipt, path: "/transactions" },
];

export default function DashboardLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const credits = user?.credits ?? 0;

  const currentPage = navItems.find((n) => n.path === location.pathname)?.label ?? "Dashboard";

  return (
    <div className="flex h-screen bg-bg-base text-text-base overflow-hidden">
      <aside className="hidden md:flex flex-col w-[240px] shrink-0 border-r border-border-base bg-bg-surface">
        <div className="h-16 flex items-center px-5 border-b border-border-base shrink-0">
          <Logo size="md" />
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ label, icon: Icon, path }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                    : "text-text-muted hover:text-text-base hover:bg-bg-hover"
                }`}
              >
                <Icon
                  size={17}
                  className={`shrink-0 ${active ? "text-white" : "text-text-faint group-hover:text-text-muted"}`}
                />
                <span className="leading-none">{label}</span>
                {active && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/50 shrink-0" />
                )}
              </Link>
            );
          })}
        </nav>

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

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ label, icon: Icon, path }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                    : "text-text-muted hover:text-text-base hover:bg-bg-hover"
                }`}
              >
                <Icon size={17} className={`shrink-0 ${active ? "text-white" : "text-text-faint"}`} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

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
            <span className="text-sm font-semibold text-text-base md:hidden">{currentPage}</span>
            <span className="hidden md:block text-sm font-semibold text-text-base">{currentPage}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600/10 border border-blue-600/20">
              <Zap size={12} className="text-blue-400 shrink-0" />
              <span className="text-xs font-semibold text-blue-400">{credits.toLocaleString()}</span>
              <span className="text-xs text-text-faint hidden sm:inline">credits</span>
            </div>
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
