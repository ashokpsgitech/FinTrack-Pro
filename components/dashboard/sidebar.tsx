"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LineChart,
  LayoutDashboard,
  TrendingUp,
  Wallet,
  Bell,
  Settings,
  ShoppingBasket,
  BarChart3,
  PlusCircle,
  PieChart,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardSidebarProps {
  userType: "individual" | "business";
}

export function DashboardSidebar({ userType }: DashboardSidebarProps) {
  const pathname = usePathname();

  const individualLinks = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/watchlist", label: "Watchlist", icon: TrendingUp },
    { href: "/dashboard/analysis", label: "ML Analysis", icon: BarChart3 },
    { href: "/dashboard/transactions", label: "Transactions", icon: Wallet },
    { href: "/dashboard/spending", label: "Spending Insights", icon: PieChart },
    { href: "/dashboard/alerts", label: "Alerts", icon: Bell },
  ];

  const businessLinks = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/commodities", label: "Commodities", icon: ShoppingBasket },
    { href: "/dashboard/analysis", label: "Price Analysis", icon: BarChart3 },
    { href: "/dashboard/transactions", label: "Transactions", icon: Wallet },
    { href: "/dashboard/spending", label: "Spending Insights", icon: PieChart },
    { href: "/dashboard/alerts", label: "Alerts", icon: Bell },
  ];

  const links = userType === "individual" ? individualLinks : businessLinks;

  return (
    <aside className="hidden w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary">
          <LineChart className="h-5 w-5 text-sidebar-primary-foreground" />
        </div>
        <span className="text-lg font-semibold text-sidebar-foreground">
          FinTrack Pro
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <link.icon className="h-5 w-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Quick Actions */}
      <div className="border-t border-sidebar-border p-4">
        <Link
          href={userType === "individual" ? "/dashboard/watchlist/add" : "/dashboard/commodities/add"}
          className="flex items-center gap-3 rounded-lg bg-sidebar-primary px-3 py-2 text-sm font-medium text-sidebar-primary-foreground transition-colors hover:bg-sidebar-primary/90"
        >
          <PlusCircle className="h-5 w-5" />
          {userType === "individual" ? "Add to Watchlist" : "Track Commodity"}
        </Link>
      </div>

      {/* Settings */}
      <div className="border-t border-sidebar-border p-4">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        >
          <Settings className="h-5 w-5" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
