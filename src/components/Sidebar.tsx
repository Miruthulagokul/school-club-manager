"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FolderOpen,
  Settings,
  PieChart,
  Users,
  ChevronLeft,
  Menu
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

export function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const pathname = usePathname();

  const links = [
    { name: "Overview", icon: LayoutDashboard, href: "/" },
    { name: "Students", icon: Users, href: "#", active: true }, // Mock active for now
    { name: "Analytics", icon: PieChart, href: "#" },
    { name: "Files", icon: FolderOpen, href: "#" },
    { name: "Settings", icon: Settings, href: "#" },
  ];

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 280 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={cn(
        "fixed left-0 top-0 h-screen z-40 hidden md:flex flex-col",
        "bg-black border-r border-white/10 shadow-xl"
      )}
    >
      {/* Header / Logo */}
      <div className="h-20 flex items-center justify-between px-6 border-b border-white/10">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2"
            >
              <span className="font-bold text-lg tracking-tight text-white">Menu</span>
            </motion.div>
          )}
        </AnimatePresence>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-white/50 hover:bg-white/10 hover:text-white"
        >
          {collapsed ? <Menu className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </Button>
      </div>

      {/* Nav Content */}
      <div className="flex-1 py-6 px-3 space-y-1">
        {links.map((link) => (
          <Tooltip key={link.name} delayDuration={0}>
            <TooltipTrigger asChild>
              <Link
                href={link.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                  link.active
                    ? "bg-primary/10 text-white font-medium"
                    : "text-zinc-400 hover:bg-white/10 hover:text-white"
                )}
              >
                {link.active && (
                  <motion.div
                    layoutId="active-nav"
                    className="absolute inset-0 bg-primary/10 rounded-xl"
                  />
                )}
                <link.icon className={cn("h-5 w-5 z-10 relative", link.active && "text-primary")} />
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="z-10 relative"
                  >
                    {link.name}
                  </motion.span>
                )}
              </Link>
            </TooltipTrigger>
            {collapsed && <TooltipContent side="right">{link.name}</TooltipContent>}
          </Tooltip>
        ))}
      </div>


    </motion.aside>
  );
}
