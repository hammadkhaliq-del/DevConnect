import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    Menu,
    Terminal,
    Bell,
    RefreshCw,
    Search,
    UserPlus,
    MessageSquare,
    CheckCircle2,
    XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { formatRelativeTime } from "../../utils/helpers";

const PAGE_TITLES = [
    { prefix: "/dashboard", label: "Dashboard" },
    { prefix: "/projects/", label: "Project Details" },
    { prefix: "/projects", label: "Projects" },
    { prefix: "/developers", label: "Developers" },
    { prefix: "/messages", label: "Messages" },
    { prefix: "/profile", label: "Profile" },
];

function Topbar({ onOpenMenu, onOpenPalette }) {
    const { pathname } = useLocation();
    const {
        unreadCount,
        requests,
        messages,
        user,
        projects,
        getDeveloperById,
        getProjectById,
        refreshData,
        dataLoading,
    } = useAuth();

    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        const onDocClick = (e) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target)
            ) {
                setOpen(false);
            }
        };
        const onKeyDown = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onDocClick);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onDocClick);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    const currentTitle =
        PAGE_TITLES.find((item) => pathname.startsWith(item.prefix))?.label ||
        "DevConnect";

    const myId = user?._id;

    const notifications = useMemo(() => {
        if (!myId) return [];
        const myProjectIds = new Set(
            projects.filter((p) => p.ownerId === myId).map((p) => p._id)
        );

        const items = [];

        // Pending incoming requests
        for (const r of requests) {
            if (r.status === "pending" && myProjectIds.has(r.projectId)) {
                const applicant =
                    r.applicant || getDeveloperById(r.applicantId);
                const proj = r.project || getProjectById(r.projectId);
                items.push({
                    id: `req-${r._id}`,
                    type: "incoming",
                    title: `${applicant?.fullName || "A developer"} applied to ${
                        proj?.title || "your project"
                    }`,
                    subtitle: `Role: ${r.roleApplied}`,
                    to: "/dashboard#requests",
                    createdAt: r.createdAt,
                });
            }
            if (r.applicantId === myId && r.status !== "pending") {
                const proj = r.project || getProjectById(r.projectId);
                items.push({
                    id: `dec-${r._id}`,
                    type: r.status === "accepted" ? "accepted" : "rejected",
                    title: `Application ${r.status} for ${
                        proj?.title || "a project"
                    }`,
                    subtitle: r.roleApplied,
                    to: `/projects/${r.projectId}`,
                    createdAt: r.updatedAt || r.createdAt,
                });
            }
        }

        // Latest unread message per sender
        const unreadSenders = new Set();
        const sortedMsgs = [...messages].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        for (const m of sortedMsgs) {
            if (
                m.receiverId === myId &&
                !m.read &&
                !unreadSenders.has(m.senderId)
            ) {
                unreadSenders.add(m.senderId);
                const sender = getDeveloperById(m.senderId);
                items.push({
                    id: `msg-${m._id}`,
                    type: "message",
                    title: `New message from ${
                        sender?.fullName || "Developer"
                    }`,
                    subtitle: m.content,
                    to: `/messages?user=${m.senderId}`,
                    createdAt: m.createdAt,
                });
            }
        }

        return items
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 8);
    }, [
        myId,
        projects,
        requests,
        messages,
        getDeveloperById,
        getProjectById,
    ]);

    const myProjectIds = useMemo(
        () => new Set(projects.filter((p) => p.ownerId === myId).map((p) => p._id)),
        [projects, myId]
    );
    const pendingIncoming = requests.filter(
        (r) => r.status === "pending" && myProjectIds.has(r.projectId)
    ).length;

    const totalBadge = unreadCount + pendingIncoming;

    return (
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#07080B]/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onOpenMenu}
                    aria-label="Open navigation menu"
                    className="rounded-xl border border-white/[0.08] bg-[#0E1016] p-2 text-zinc-300 transition hover:border-white/[0.16] hover:text-white lg:hidden"
                >
                    <Menu size={17} />
                </button>

                <Link
                    to="/dashboard"
                    className="flex items-center gap-2 lg:hidden"
                >
                    <Terminal size={18} className="text-blue-400" />
                    <span className="font-display text-base font-bold text-white">
                        DevConnect
                    </span>
                </Link>

                <div className="hidden items-center gap-2 text-sm lg:flex">
                    <span className="font-mono text-xs text-zinc-600">
                        devconnect /
                    </span>
                    <span className="font-medium text-zinc-200">
                        {currentTitle}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-2.5">
                {onOpenPalette && (
                    <button
                        type="button"
                        onClick={onOpenPalette}
                        aria-label="Quick jump (Ctrl+K)"
                        className="hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0E1016] px-3 py-1.5 text-xs text-zinc-500 transition hover:border-white/[0.16] hover:text-zinc-200 sm:inline-flex"
                    >
                        <Search size={13} />
                        <span>Jump to...</span>
                        <kbd className="rounded border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
                            Ctrl K
                        </kbd>
                    </button>
                )}

                <button
                    type="button"
                    onClick={refreshData}
                    disabled={dataLoading}
                    title="Sync latest data from API"
                    aria-label="Refresh data"
                    className="rounded-xl border border-white/[0.08] bg-[#0E1016] p-2 text-zinc-400 transition hover:border-white/[0.16] hover:text-white disabled:opacity-50"
                >
                    <RefreshCw
                        size={15}
                        className={dataLoading ? "animate-spin" : ""}
                    />
                </button>

                {/* Notifications Dropdown */}
                <div ref={dropdownRef} className="relative">
                    <button
                        type="button"
                        onClick={() => setOpen((prev) => !prev)}
                        aria-label="Open notifications"
                        aria-expanded={open}
                        className="relative rounded-xl border border-white/[0.08] bg-[#0E1016] p-2 text-zinc-400 transition hover:border-white/[0.16] hover:text-white"
                    >
                        <Bell size={15} />
                        {totalBadge > 0 && (
                            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 font-mono text-[9px] font-bold text-white">
                                {totalBadge}
                            </span>
                        )}
                    </button>

                    {open && (
                        <div className="animate-modal-panel absolute right-0 top-12 z-40 w-80 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0F1117] shadow-[0_24px_64px_rgba(0,0,0,0.75)] sm:w-96">
                            <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                                <p className="font-display text-sm font-semibold text-white">
                                    Notifications
                                </p>
                                <span className="font-mono text-[10px] text-zinc-500">
                                    {notifications.length} recent
                                </span>
                            </div>

                            <div className="max-h-80 divide-y divide-white/[0.06] overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="px-4 py-8 text-center">
                                        <Bell
                                            size={18}
                                            className="mx-auto text-zinc-600"
                                        />
                                        <p className="mt-2 text-xs text-zinc-500">
                                            You&apos;re all caught up!
                                        </p>
                                    </div>
                                ) : (
                                    notifications.map((item) => {
                                        const Icon =
                                            item.type === "incoming"
                                                ? UserPlus
                                                : item.type === "accepted"
                                                  ? CheckCircle2
                                                  : item.type === "rejected"
                                                    ? XCircle
                                                    : MessageSquare;
                                        const iconColor =
                                            item.type === "incoming"
                                                ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
                                                : item.type === "accepted"
                                                  ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                                                  : item.type === "rejected"
                                                    ? "text-rose-400 bg-rose-500/10 border-rose-500/20"
                                                    : "text-blue-400 bg-blue-500/10 border-blue-500/20";

                                        return (
                                            <Link
                                                key={item.id}
                                                to={item.to}
                                                onClick={() => setOpen(false)}
                                                className="flex items-start gap-3 px-4 py-3 transition hover:bg-white/[0.03]"
                                            >
                                                <div
                                                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconColor}`}
                                                >
                                                    <Icon size={14} />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="line-clamp-2 text-xs font-medium text-zinc-100">
                                                        {item.title}
                                                    </p>
                                                    <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                                                        {item.subtitle}
                                                    </p>
                                                </div>
                                                <span className="shrink-0 font-mono text-[10px] text-zinc-600">
                                                    {formatRelativeTime(
                                                        item.createdAt
                                                    )}
                                                </span>
                                            </Link>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <Link
                    to="/"
                    className="hidden rounded-xl border border-white/[0.08] bg-[#0E1016] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.16] hover:text-white sm:inline-flex"
                >
                    Home
                </Link>
            </div>
        </header>
    );
}

export default Topbar;
