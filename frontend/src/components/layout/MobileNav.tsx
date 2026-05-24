"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Zap, BarChart2, Brain, Upload, Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home",      href: "/",                 icon: LayoutDashboard },
  { label: "Forecast",  href: "/forecast",          icon: Zap             },
  { label: "Analytics", href: "/analytics",         icon: BarChart2       },
  { label: "Model",     href: "/model-performance", icon: Brain           },
  { label: "Upload",    href: "/upload",            icon: Upload          },
  { label: "About",     href: "/about",             icon: Info            },
];

export default function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 lg:hidden">
      {/* Blur backdrop */}
      <div className="absolute inset-0 bg-[#080d1a]/90 backdrop-blur-xl border-t border-white/[0.06]" />

      <div className="relative flex items-stretch h-16 px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex-1 flex flex-col items-center justify-center gap-1 relative"
            >
              <motion.div
                whileTap={{ scale: 0.85 }}
                transition={{ duration: 0.1 }}
                className="flex flex-col items-center gap-1 w-full py-1"
              >
                {/* Active indicator dot above icon */}
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-dot"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}

                <div
                  className={cn(
                    "w-8 h-8 rounded-xl flex items-center justify-center transition-colors duration-150",
                    isActive
                      ? "bg-cyan-500/15"
                      : "bg-transparent"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-[18px] h-[18px] transition-colors duration-150",
                      isActive ? "text-cyan-400" : "text-slate-500"
                    )}
                  />
                </div>

                <span
                  className={cn(
                    "text-[9px] font-semibold leading-none transition-colors duration-150",
                    isActive ? "text-cyan-400" : "text-slate-600"
                  )}
                >
                  {item.label}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
