"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  Sparkles, 
  Send, 
  TrendingUp, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Database,
  Building
} from "lucide-react";
import { store, UserProfile } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import ThemeToggle from "@/components/ThemeToggle";

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ReactNode;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth Protection Shield
  useEffect(() => {
    const unsubscribe = store.onAuthStateChanged((profile) => {
      if (!profile) {
        // Redirect to login if user session is invalid
        router.push("/login");
      } else {
        setUser(profile);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    try {
      await store.signOut();
      toast("Successfully signed out");
      router.push("/login");
    } catch (error) {
      toast("Error signing out", "error");
    }
  };

  const navItems: SidebarItem[] = [
    { name: "Overview", href: "/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
    { name: "Customers", href: "/dashboard/customers", icon: <Users className="h-5 w-5" /> },
    { name: "AI Reply Assistant", href: "/dashboard/reply-generator", icon: <Sparkles className="h-5 w-5" /> },
    { name: "Review Request Hub", href: "/dashboard/request", icon: <Send className="h-5 w-5" /> },
    { name: "Analytics", href: "/dashboard/analytics", icon: <TrendingUp className="h-5 w-5" /> },
    { name: "Settings", href: "/dashboard/settings", icon: <Settings className="h-5 w-5" /> },
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <svg
          className="animate-spin h-8 w-8 text-indigo-600 mb-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-sm text-muted-foreground font-medium">Verifying Session Security...</span>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground transition-colors duration-200">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-sidebar-border bg-sidebar-bg text-sidebar-fg transition-all duration-300 md:static ${
          mobileMenuOpen ? "translate-x-0 w-64" : "-translate-x-full w-64 md:translate-x-0"
        } ${sidebarCollapsed ? "md:w-20" : "md:w-64"}`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            {(!sidebarCollapsed || mobileMenuOpen) && (
              <span className="font-bold tracking-tight text-foreground truncate">ReviewBoost AI</span>
            )}
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden rounded-lg p-1 text-muted-foreground hover:bg-sidebar-accent cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sidebar Links */}
        <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-all group cursor-pointer ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm shadow-indigo-500/10"
                    : "hover:bg-sidebar-accent hover:text-foreground text-sidebar-fg/80"
                }`}
              >
                <span className={`flex-shrink-0 transition-transform duration-250 ${!isActive && "group-hover:scale-110"}`}>
                  {item.icon}
                </span>
                {(!sidebarCollapsed || mobileMenuOpen) && (
                  <span className="truncate">{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-sidebar-border space-y-2">
          {/* User info */}
          {(!sidebarCollapsed || mobileMenuOpen) ? (
            <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-sidebar-accent/50">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold flex-shrink-0">
                {user.business_name ? user.business_name.substring(0, 2).toUpperCase() : "US"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-foreground truncate">{user.business_name}</p>
                <p className="text-[10px] text-muted-foreground truncate uppercase tracking-wider font-semibold">{user.plan} plan</p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center py-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold">
                {user.business_name ? user.business_name.substring(0, 2).toUpperCase() : "US"}
              </div>
            </div>
          )}

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer ${
              sidebarCollapsed && !mobileMenuOpen ? "justify-center" : ""
            }`}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {(!sidebarCollapsed || mobileMenuOpen) && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Panel Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header Nav */}
        <header className="flex h-16 items-center justify-between border-b border-border/40 bg-card/60 px-4 md:px-6 z-10 sticky top-0 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden rounded-lg p-1.5 text-muted-foreground hover:bg-muted cursor-pointer"
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* Collapse/Expand Sidebar button */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden md:flex rounded-lg p-1 text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              {sidebarCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>

            <h1 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
              {navItems.find((n) => pathname === n.href)?.name || "Dashboard"}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Mock Mode indicator badge */}
            {!store.isLive() && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full text-xs font-semibold">
                <Database className="h-3.5 w-3.5" />
                Local Mock Storage Active
              </div>
            )}
            <ThemeToggle />
          </div>
        </header>

        {/* Global Mock Mode Notification Banner for smaller displays */}
        {!store.isLive() && (
          <div className="sm:hidden w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-amber-500 text-white text-[11px] font-semibold text-center leading-none">
            <Database className="h-3 w-3" />
            Using Local Sandbox Database
          </div>
        )}

        {/* Main Panel Scrolling Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-background/50">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
