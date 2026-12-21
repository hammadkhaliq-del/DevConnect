import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AlertTriangle, RefreshCw } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import CommandPalette from "../components/ui/CommandPalette";
import { useAuth } from "../context/AuthContext";

function DashboardLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [paletteOpen, setPaletteOpen] = useState(false);
    const { pathname } = useLocation();
    const { dataError, refreshData, dataLoading } = useAuth();

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setPaletteOpen((prev) => !prev);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    return (
        <div className="min-h-screen bg-[#07080B] text-zinc-100">
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="flex min-h-screen flex-col lg:pl-64">
                <Topbar
                    onOpenMenu={() => setSidebarOpen(true)}
                    onOpenPalette={() => setPaletteOpen(true)}
                />

                <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {dataError && (
                        <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-rose-500/25 bg-rose-500/[0.06] px-5 py-3.5 text-sm text-rose-200 sm:flex-row sm:items-center">
                            <div className="flex items-start gap-2.5">
                                <AlertTriangle
                                    size={17}
                                    className="mt-0.5 shrink-0 text-rose-400"
                                />
                                <span>{dataError}</span>
                            </div>
                            <button
                                type="button"
                                onClick={refreshData}
                                disabled={dataLoading}
                                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20 disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={13}
                                    className={dataLoading ? "animate-spin" : ""}
                                />
                                Retry
                            </button>
                        </div>
                    )}

                    <div key={pathname} className="animate-page-enter">
                        <Outlet />
                    </div>
                </main>
            </div>

            <CommandPalette
                isOpen={paletteOpen}
                onClose={() => setPaletteOpen(false)}
            />
        </div>
    );
}

export default DashboardLayout;
