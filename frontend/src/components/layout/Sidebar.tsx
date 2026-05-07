"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Map, TrendingUp, MessageSquare, Home } from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/states", label: "State Analysis", icon: Map },
  { href: "/trends", label: "Trends", icon: TrendingUp },
  { href: "/ai-insights", label: "AI Insights", icon: MessageSquare },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-[#0c1222] border-r border-border flex flex-col z-50">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-saffron flex items-center justify-center text-xl">
            🗳️
          </div>
          <div>
            <h1 className="text-lg font-bold text-india-white">ElectionLens</h1>
            <p className="text-xs text-muted-foreground">India Election Insights</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? "bg-saffron/20 text-saffron border border-saffron/30"
                  : "text-muted-foreground hover:bg-card hover:text-foreground"
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <BarChart3 size={14} />
          <span>Powered by Google Cloud</span>
        </div>
      </div>
    </aside>
  );
}
