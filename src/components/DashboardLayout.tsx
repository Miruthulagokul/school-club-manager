"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { cn } from "@/lib/utils";
import { Bell, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="min-h-screen bg-white text-foreground font-sans selection:bg-primary/20">
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

            <motion.div
                animate={{ paddingLeft: collapsed ? "80px" : "280px" }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="min-h-screen flex flex-col relative z-0" // Removed padding
            >
                {/* Top Header */}
                <header className="h-20 flex items-center justify-between bg-black border-b border-white/10 px-8 sticky top-0 z-30">
                    <div className="flex flex-col">
                        <h1 className="text-xl font-bold tracking-tight text-white">AMM School</h1>
                        <p className="text-sm text-zinc-400">Student Records Management</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative hidden md:block group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-primary transition-colors" />
                            <input
                                className="h-10 w-64 rounded-xl bg-zinc-900 border border-white/5 pl-10 pr-4 text-sm text-white focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-zinc-500"
                                placeholder="Search students..."
                            />
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 p-8 overflow-hidden flex flex-col relative">
                    {children}
                </main>
            </motion.div>
        </div>
    );
}
