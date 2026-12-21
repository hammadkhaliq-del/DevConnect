import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    LayoutDashboard,
    FolderKanban,
    Users,
    MessageSquare,
    UserCircle2,
    Home,
    CornerDownLeft,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getAvatarTone, getInitials } from "../../utils/helpers";

const QUICK_PAGES = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, group: "Pages" },
    { label: "Projects", path: "/projects", icon: FolderKanban, group: "Pages" },
    { label: "Developers", path: "/developers", icon: Users, group: "Pages" },
    { label: "Messages", path: "/messages", icon: MessageSquare, group: "Pages" },
    { label: "My Profile", path: "/profile/me", icon: UserCircle2, group: "Pages" },
    { label: "Public Home", path: "/", icon: Home, group: "Pages" },
];

function CommandPalette({ isOpen, onClose }) {
    const navigate = useNavigate();
    const { projects, developers, user } = useAuth();
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;
        const timer = setTimeout(() => {
            inputRef.current?.focus();
        }, 10);
        const origOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            clearTimeout(timer);
            document.body.style.overflow = origOverflow;
        };
    }, [isOpen]);

    const items = useMemo(() => {
        const q = query.trim().toLowerCase();

        const pageItems = QUICK_PAGES.filter(
            (p) => !q || p.label.toLowerCase().includes(q)
        ).map((p) => ({
            id: `page-${p.path}`,
            group: "Pages",
            label: p.label,
            sub: p.path,
            path: p.path,
            icon: p.icon,
        }));

        const projectItems = projects
            .filter(
                (proj) =>
                    !q ||
                    proj.title.toLowerCase().includes(q) ||
                    (proj.skills || []).some((s) =>
                        s.toLowerCase().includes(q)
                    )
            )
            .slice(0, q ? 6 : 4)
            .map((proj) => ({
                id: `proj-${proj._id}`,
                group: "Projects",
                label: proj.title,
                sub: (proj.skills || []).slice(0, 3).join(" · "),
                path: `/projects/${proj._id}`,
                icon: FolderKanban,
            }));

        const devItems = developers
            .filter(
                (dev) =>
                    !q ||
                    dev.fullName.toLowerCase().includes(q) ||
                    (dev.role || "").toLowerCase().includes(q)
            )
            .slice(0, q ? 6 : 4)
            .map((dev) => ({
                id: `dev-${dev._id}`,
                group: "Developers",
                label: dev.fullName,
                sub: dev.role || "Developer",
                path:
                    dev._id === user?._id
                        ? "/profile/me"
                        : `/profile/${dev._id}`,
                avatar: dev.fullName,
            }));

        return [...pageItems, ...projectItems, ...devItems];
    }, [query, projects, developers, user?._id]);

    const safeIndex = items.length > 0 ? activeIndex % items.length : 0;

    const handleSelect = (item) => {
        if (!item) return;
        setQuery("");
        setActiveIndex(0);
        onClose?.();
        navigate(item.path);
    };

    const handleClose = () => {
        setQuery("");
        setActiveIndex(0);
        onClose?.();
    };

    const handleKeyDown = (e) => {
        if (e.key === "Escape") {
            e.preventDefault();
            handleClose();
        } else if (e.key === "ArrowDown" && items.length > 0) {
            e.preventDefault();
            setActiveIndex((prev) => (prev + 1) % items.length);
        } else if (e.key === "ArrowUp" && items.length > 0) {
            e.preventDefault();
            setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
        } else if (e.key === "Enter" && items[safeIndex]) {
            e.preventDefault();
            handleSelect(items[safeIndex]);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
        >
            <div
                className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-sm"
                onClick={handleClose}
            />

            <div className="animate-modal-panel relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0F1117] shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
                {/* Input */}
                <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
                    <Search size={17} className="shrink-0 text-zinc-500" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setActiveIndex(0);
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder="Jump to a page, project, or developer..."
                        className="w-full bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
                    />
                    <kbd className="rounded border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
                        ESC
                    </kbd>
                </div>

                {/* Results */}
                <div className="max-h-80 overflow-y-auto p-2">
                    {items.length === 0 ? (
                        <p className="py-10 text-center text-xs text-zinc-500">
                            No matches for &ldquo;{query}&rdquo;.
                        </p>
                    ) : (
                        items.map((item, idx) => {
                            const Icon = item.icon;
                            const isActive = idx === safeIndex;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onMouseEnter={() => setActiveIndex(idx)}
                                    onClick={() => handleSelect(item)}
                                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                                        isActive
                                            ? "bg-white/[0.08] text-white"
                                            : "text-zinc-300 hover:bg-white/[0.04]"
                                    }`}
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        {item.avatar ? (
                                            <div
                                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border bg-gradient-to-br text-[10px] font-bold ${getAvatarTone(
                                                    item.avatar
                                                )}`}
                                            >
                                                {getInitials(item.avatar)}
                                            </div>
                                        ) : (
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-400">
                                                <Icon size={14} />
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">
                                                {item.label}
                                            </p>
                                            <p className="truncate text-[11px] text-zinc-500">
                                                {item.sub}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <span className="font-mono text-[10px] text-zinc-600">
                                            {item.group}
                                        </span>
                                        {isActive && (
                                            <CornerDownLeft
                                                size={12}
                                                className="text-zinc-400"
                                            />
                                        )}
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Footer Hint */}
                <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#0B0D12] px-4 py-2 font-mono text-[10px] text-zinc-500">
                    <span>↑↓ navigate · ↵ open</span>
                    <span>DevConnect Quick Jump</span>
                </div>
            </div>
        </div>
    );
}

export default CommandPalette;
