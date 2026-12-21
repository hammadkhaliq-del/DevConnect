import { NavLink, Link, useNavigate } from "react-router-dom";
import {
    Terminal,
    LayoutDashboard,
    FolderKanban,
    Users,
    MessageSquare,
    UserCircle2,
    LogOut,
    X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getAvatarTone, getInitials } from "../../utils/helpers";

function Sidebar({ isOpen, onClose }) {
    const { user, unreadCount, socketConnected, logout } = useAuth();
    const navigate = useNavigate();

    const navItems = [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/projects", label: "Projects", icon: FolderKanban },
        { to: "/developers", label: "Developers", icon: Users },
        {
            to: "/messages",
            label: "Messages",
            icon: MessageSquare,
            badge: unreadCount,
        },
        { to: "/profile/me", label: "Profile", icon: UserCircle2 },
    ];

    const handleLogout = () => {
        logout();
        onClose?.();
        navigate("/login");
    };

    const avatarTone = getAvatarTone(user?.fullName || "Dev");

    const sidebarContent = (
        <div className="flex h-full flex-col bg-[#0A0C10]">
            {/* Brand Header */}
            <div className="flex h-16 items-center justify-between border-b border-white/[0.07] px-5">
                <Link
                    to="/dashboard"
                    onClick={onClose}
                    className="flex items-center gap-2.5"
                >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/15 text-blue-400">
                        <Terminal size={17} strokeWidth={2.2} />
                    </div>
                    <span className="font-display text-[17px] font-bold tracking-tight text-white">
                        DevConnect
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close sidebar"
                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/[0.06] hover:text-white lg:hidden"
                >
                    <X size={18} />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
                <p className="mb-2.5 px-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-600">
                    Workspace
                </p>

                {navItems.map(({ to, label, icon: Icon, badge }) => (
                    <NavLink
                        key={to}
                        to={to}
                        onClick={onClose}
                        className={({ isActive }) =>
                            `group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                isActive
                                    ? "bg-white/[0.07] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                                    : "text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-100"
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full bg-blue-500" />
                                )}
                                <span className="flex items-center gap-3">
                                    <Icon
                                        size={17}
                                        className={
                                            isActive
                                                ? "text-blue-400"
                                                : "text-zinc-500 group-hover:text-zinc-300"
                                        }
                                    />
                                    {label}
                                </span>

                                {badge > 0 && (
                                    <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                                        {badge > 99 ? "99+" : badge}
                                    </span>
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Live Connection Status */}
            <div className="mx-3 mb-3 flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px]">
                <span className="text-zinc-500">Realtime</span>
                <span
                    className={`inline-flex items-center gap-1.5 font-mono font-medium ${
                        socketConnected ? "text-emerald-400" : "text-zinc-500"
                    }`}
                >
                    <span
                        className={`h-1.5 w-1.5 rounded-full ${
                            socketConnected
                                ? "live-dot bg-emerald-400"
                                : "bg-zinc-600"
                        }`}
                    />
                    {socketConnected ? "Live" : "Offline"}
                </span>
            </div>

            {/* User Footer */}
            <div className="border-t border-white/[0.07] p-3">
                <Link
                    to="/profile/me"
                    onClick={onClose}
                    className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-white/[0.04]"
                >
                    <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-gradient-to-br text-xs font-bold ${avatarTone}`}
                    >
                        {getInitials(user?.fullName || "DC")}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-zinc-100">
                            {user?.fullName || "Account"}
                        </p>
                        <p className="truncate text-[11px] text-zinc-500">
                            {user?.role || "Developer"}
                        </p>
                    </div>
                </Link>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                >
                    <LogOut size={15} />
                    Log out
                </button>
            </div>
        </div>
    );

    return (
        <>
            <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-white/[0.07]">
                {sidebarContent}
            </aside>

            {isOpen && (
                <div className="fixed inset-0 z-40 flex lg:hidden">
                    <div
                        className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <aside className="animate-drawer-in relative z-10 flex w-64 max-w-[80vw] flex-col border-r border-white/[0.08] shadow-2xl">
                        {sidebarContent}
                    </aside>
                </div>
            )}
        </>
    );
}

export default Sidebar;
