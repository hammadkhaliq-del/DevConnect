import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    ArrowUpRight,
    Users,
    FolderKanban,
    MessageSquare,
    Search,
    RefreshCw,
    AlertTriangle,
    Terminal,
    GitBranch,
    Zap,
} from "lucide-react";
import Navbar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import ProjectCard from "../components/ui/ProjectCard";
import { ProjectCardSkeleton, Skeleton } from "../components/common/Skeleton";
import EmptyState from "../components/common/EmptyState";
import Reveal from "../components/common/Reveal";
import { publicAPI, projectsAPI, getApiErrorMessage } from "../services/api";
import { formatRelativeTime, getStatusMeta } from "../utils/helpers";

function Home() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const [stats, setStats] = useState(null);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState("");

    const loadPublicData = useCallback(async () => {
        setLoading(true);
        setApiError("");
        try {
            const [statsRes, projectsRes] = await Promise.all([
                publicAPI.getStats(),
                projectsAPI.getAll({ limit: 3 }),
            ]);
            setStats(statsRes.data);
            setProjects(Array.isArray(projectsRes.data) ? projectsRes.data : []);
        } catch (err) {
            setApiError(
                getApiErrorMessage(
                    err,
                    "Unable to load live platform data right now."
                )
            );
            setStats(null);
            setProjects([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.all([
            publicAPI.getStats(),
            projectsAPI.getAll({ limit: 3 }),
        ])
            .then(([statsRes, projectsRes]) => {
                if (!active) return;
                setStats(statsRes.data);
                setProjects(
                    Array.isArray(projectsRes.data) ? projectsRes.data : []
                );
            })
            .catch((err) => {
                if (!active) return;
                setApiError(
                    getApiErrorMessage(
                        err,
                        "Unable to load live platform data right now."
                    )
                );
                setStats(null);
                setProjects([]);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        const query = searchQuery.trim();
        navigate(
            query ? `/projects?search=${encodeURIComponent(query)}` : "/projects"
        );
    };

    const statItems = [
        { label: "Developers", value: stats?.developers },
        { label: "Active Projects", value: stats?.projects },
        { label: "Open Roles", value: stats?.openProjects },
        { label: "Collaborations", value: stats?.collaborations },
    ];

    return (
        <div className="min-h-screen bg-[#07080B] text-zinc-100">
            <Navbar />

            {/* Editorial Split Hero */}
            <section className="relative overflow-hidden border-b border-white/[0.06] bg-dots">
                {/* Subtle directional spotlight */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-blue-600/[0.08] blur-[120px]"
                />

                <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
                    {/* Left Headline Column */}
                    <div className="lg:col-span-7">
                        <div className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#0E1016] px-3 py-1 font-mono text-[11px] font-medium text-zinc-300">
                            <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            LIVE COLLABORATION PLATFORM
                        </div>

                        <h1
                            style={{ animationDelay: "70ms" }}
                            className="animate-fade-up font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-6xl"
                        >
                            Ship real software
                            <br />
                            with engineers who
                            <span className="text-blue-400"> match your stack.</span>
                        </h1>

                        <p
                            style={{ animationDelay: "140ms" }}
                            className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg"
                        >
                            Skip endless scrolling and dead Discord servers.
                            Post your technical spec, discover available
                            developers by stack, and coordinate in real time.
                        </p>

                        {/* Search + CTAs */}
                        <form
                            onSubmit={handleSearch}
                            style={{ animationDelay: "210ms" }}
                            className="animate-fade-up mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-white/[0.1] bg-[#0E1016] p-2 shadow-[0_8px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.04)] transition focus-within:border-blue-500/60"
                        >
                            <Search
                                className="ml-2.5 shrink-0 text-zinc-500"
                                size={17}
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search React, Python, AI/ML, Node.js..."
                                className="w-full bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
                            />
                            <button
                                type="submit"
                                className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                            >
                                Search
                            </button>
                        </form>

                        <div
                            style={{ animationDelay: "280ms" }}
                            className="animate-fade-up mt-6 flex flex-wrap items-center gap-3"
                        >
                            <Link
                                to="/register"
                                className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-white"
                            >
                                Create Account
                                <ArrowRight size={16} />
                            </Link>
                            <Link
                                to="/projects"
                                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-[#0E1016] px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-white/[0.22] hover:bg-[#151822]"
                            >
                                Browse Projects
                            </Link>
                        </div>
                    </div>

                    {/* Right Live Activity Feed Panel */}
                    <div
                        style={{ animationDelay: "180ms" }}
                        className="animate-fade-up lg:col-span-5"
                    >
                        <div className="surface-card overflow-hidden rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.6)]">
                            <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0A0C10] px-4 py-3">
                                <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-400">
                                    <Terminal size={13} className="text-blue-400" />
                                    live-projects.feed
                                </div>
                                <span
                                    className={`inline-flex items-center gap-1.5 font-mono text-[10px] ${
                                        apiError
                                            ? "text-rose-400"
                                            : loading
                                              ? "text-zinc-500"
                                              : "text-emerald-400"
                                    }`}
                                >
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${
                                            apiError
                                                ? "bg-rose-400"
                                                : loading
                                                  ? "bg-zinc-500"
                                                  : "live-dot bg-emerald-400"
                                        }`}
                                    />
                                    {apiError
                                        ? "offline"
                                        : loading
                                          ? "syncing"
                                          : "connected"}
                                </span>
                            </div>

                            <div className="divide-y divide-white/[0.06]">
                                {loading ? (
                                    [0, 1, 2].map((i) => (
                                        <div key={i} className="space-y-2.5 p-4">
                                            <div className="flex justify-between">
                                                <Skeleton className="h-4 w-44" />
                                                <Skeleton className="h-4 w-14 rounded-full" />
                                            </div>
                                            <Skeleton className="h-3 w-full" />
                                            <div className="flex gap-1.5">
                                                <Skeleton className="h-4 w-12" />
                                                <Skeleton className="h-4 w-14" />
                                            </div>
                                        </div>
                                    ))
                                ) : apiError ? (
                                    <div className="p-6 text-center">
                                        <AlertTriangle
                                            size={20}
                                            className="mx-auto text-rose-400"
                                        />
                                        <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                                            {apiError}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={loadPublicData}
                                            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
                                        >
                                            <RefreshCw size={12} />
                                            Retry
                                        </button>
                                    </div>
                                ) : projects.length === 0 ? (
                                    <div className="p-8 text-center">
                                        <FolderKanban
                                            size={20}
                                            className="mx-auto text-zinc-600"
                                        />
                                        <p className="mt-2 text-xs text-zinc-500">
                                            Database connected — no projects posted yet.
                                        </p>
                                        <Link
                                            to="/register"
                                            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                                        >
                                            Post the first build
                                            <ArrowRight size={12} />
                                        </Link>
                                    </div>
                                ) : (
                                    projects.map((proj) => {
                                        const status = getStatusMeta(proj.status);
                                        return (
                                            <Link
                                                key={proj._id}
                                                to={`/projects/${proj._id}`}
                                                className="block p-4 transition hover:bg-white/[0.025]"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <p className="truncate font-display text-sm font-semibold text-zinc-100">
                                                        {proj.title}
                                                    </p>
                                                    <span
                                                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${status.className}`}
                                                    >
                                                        {status.label}
                                                    </span>
                                                </div>
                                                <p className="mt-1 line-clamp-1 text-xs text-zinc-500">
                                                    {proj.description}
                                                </p>
                                                <div className="mt-2.5 flex items-center justify-between text-[11px]">
                                                    <div className="flex gap-1.5 font-mono text-zinc-400">
                                                        {(proj.skills || [])
                                                            .slice(0, 2)
                                                            .map((s) => (
                                                                <span
                                                                    key={s}
                                                                    className="rounded border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5"
                                                                >
                                                                    {s}
                                                                </span>
                                                            ))}
                                                    </div>
                                                    <span className="font-mono text-zinc-600">
                                                        {formatRelativeTime(
                                                            proj.createdAt
                                                        )}
                                                    </span>
                                                </div>
                                            </Link>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Real MongoDB Stats Strip */}
            <section className="border-b border-white/[0.06] bg-[#0A0C10]">
                <Reveal className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-white/[0.06] md:grid-cols-4 md:divide-y-0">
                    {statItems.map(({ label, value }) => (
                        <div key={label} className="px-6 py-8 sm:px-8">
                            {loading ? (
                                <Skeleton className="h-9 w-16" />
                            ) : (
                                <p className="font-mono text-3xl font-semibold tracking-tight text-white">
                                    {typeof value === "number" ? value : "—"}
                                </p>
                            )}
                            <p className="mt-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500">
                                {label}
                            </p>
                        </div>
                    ))}
                </Reveal>
            </section>

            {/* Asymmetric Bento Features */}
            <section id="features" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
                <Reveal className="mb-12 max-w-2xl">
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-blue-400">
                        Built for momentum
                    </p>
                    <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                        Everything needed to turn a repo idea into a working team.
                    </h2>
                </Reveal>

                <Reveal delay={80} className="grid gap-4 md:grid-cols-12">
                    <div className="surface-card surface-card-hover flex flex-col justify-between rounded-2xl p-7 md:col-span-7">
                        <div>
                            <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/10 text-blue-400">
                                <Users size={19} />
                            </div>
                            <h3 className="font-display text-xl font-semibold text-white">
                                Stack-matched developer discovery
                            </h3>
                            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-zinc-400">
                                Filter live profiles by React, Node.js, Python,
                                AI/ML, TypeScript, and real-time availability
                                flags—no cold DMs to inactive accounts.
                            </p>
                        </div>
                        <div className="mt-6 flex flex-wrap gap-2 font-mono text-[11px] text-zinc-300">
                            {["React", "Node.js", "Python", "TypeScript", "AI/ML"].map(
                                (tag) => (
                                    <span
                                        key={tag}
                                        className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1"
                                    >
                                        {tag}
                                    </span>
                                )
                            )}
                        </div>
                    </div>

                    <div className="surface-card surface-card-hover rounded-2xl p-7 md:col-span-5">
                        <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                            <GitBranch size={19} />
                        </div>
                        <h3 className="font-display text-xl font-semibold text-white">
                            Structured join requests
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                            Candidates apply with their target role and pitch.
                            Owners accept or decline in one click, updating the
                            project roster immediately in MongoDB.
                        </p>
                    </div>

                    <div className="surface-card surface-card-hover rounded-2xl p-7 md:col-span-5">
                        <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-400">
                            <MessageSquare size={19} />
                        </div>
                        <h3 className="font-display text-xl font-semibold text-white">
                            Direct Socket.io messaging
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                            Split-pane real-time messaging backed by persistent
                            MongoDB threads, unread indicators, and deep profile
                            links.
                        </p>
                    </div>

                    <div className="surface-card surface-card-hover rounded-2xl p-7 md:col-span-7">
                        <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05] text-zinc-200">
                            <Zap size={19} />
                        </div>
                        <h3 className="font-display text-xl font-semibold text-white">
                            Transparent team capacity
                        </h3>
                        <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-zinc-400">
                            Every project card surfaces live team capacity,
                            open/in-progress status, GitHub repository links,
                            and the exact tech stack required before you apply.
                        </p>
                    </div>
                </Reveal>
            </section>

            {/* Live Projects Grid */}
            <section className="border-t border-white/[0.06] bg-[#0A0C10]/60 py-20">
                <Reveal className="mx-auto max-w-7xl px-5 sm:px-8">
                    <div className="mb-10 flex items-end justify-between gap-4">
                        <div>
                            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
                                From the database
                            </p>
                            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                                Latest Projects
                            </h2>
                        </div>
                        <Link
                            to="/projects"
                            className="inline-flex items-center gap-1 text-sm font-medium text-blue-400 transition hover:text-blue-300"
                        >
                            View all
                            <ArrowUpRight size={15} />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid gap-5 md:grid-cols-3">
                            {[0, 1, 2].map((i) => (
                                <ProjectCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : apiError ? (
                        <EmptyState
                            icon={AlertTriangle}
                            title="Backend API unreachable"
                            description={apiError}
                            actionLabel="Retry Connection"
                            onAction={loadPublicData}
                        />
                    ) : projects.length === 0 ? (
                        <EmptyState
                            icon={FolderKanban}
                            title="No projects published yet"
                            description="Sign up and post the very first project on DevConnect."
                            actionLabel="Create Account"
                            onAction={() => navigate("/register")}
                        />
                    ) : (
                        <div className="grid gap-5 md:grid-cols-3">
                            {projects.map((project, index) => (
                                <div
                                    key={project._id}
                                    style={{ animationDelay: `${index * 60}ms` }}
                                    className="animate-fade-up h-full"
                                >
                                    <ProjectCard project={project} />
                                </div>
                            ))}
                        </div>
                    )}
                </Reveal>
            </section>

            {/* Closing CTA */}
            <section className="relative overflow-hidden border-t border-white/[0.06] px-5 py-24 text-center sm:px-8">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-64 w-[520px] rounded-full bg-blue-600/10 blur-[100px]"
                />
                <Reveal className="relative mx-auto max-w-2xl">
                    <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                        Ready to build something worth shipping?
                    </h2>
                    <p className="mt-4 text-sm text-zinc-400 sm:text-base">
                        Create your developer profile in under a minute and
                        connect with collaborators today.
                    </p>
                    <Link
                        to="/register"
                        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition hover:bg-blue-500"
                    >
                        Join DevConnect
                        <ArrowRight size={16} />
                    </Link>
                </Reveal>
            </section>

            <Footer />
        </div>
    );
}

export default Home;
