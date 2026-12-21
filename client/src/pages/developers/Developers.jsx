import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import useDebounce from "../../hooks/useDebounce";
import SearchBar from "../../components/common/SearchBar";
import EmptyState from "../../components/common/EmptyState";
import { DeveloperCardSkeleton } from "../../components/common/Skeleton";
import SkillBadge from "../../components/ui/SkillBadge";
import DeveloperCard from "../../components/ui/DeveloperCard";
import {
    TECH_STACK_FILTERS,
    computeSkillMatch,
} from "../../utils/helpers";

function Developers() {
    const [searchParams] = useSearchParams();
    const { developers, user, dataLoading, onlineUserIds } = useAuth();
    const [search, setSearch] = useState("");
    const [availableOnly, setAvailableOnly] = useState(false);
    const [sortBy, setSortBy] = useState("match");
    const [activeSkill, setActiveSkill] = useState(
        searchParams.get("skill") || "All"
    );

    const skillFilters = useMemo(() => {
        if (
            activeSkill &&
            activeSkill !== "All" &&
            !TECH_STACK_FILTERS.some(
                (s) => s.toLowerCase() === activeSkill.toLowerCase()
            )
        ) {
            return [...TECH_STACK_FILTERS, activeSkill];
        }
        return TECH_STACK_FILTERS;
    }, [activeSkill]);

    const debouncedSearch = useDebounce(search, 200);

    const filteredDevelopers = useMemo(() => {
        const query = debouncedSearch.trim().toLowerCase();
        const mySkills = user?.skills || [];

        const list = developers.filter((dev) => {
            const matchesSearch =
                !query ||
                dev.fullName?.toLowerCase().includes(query) ||
                dev.role?.toLowerCase().includes(query) ||
                (dev.skills || []).some((s) =>
                    s.toLowerCase().includes(query)
                );

            const matchesAvailability = !availableOnly || Boolean(dev.available);

            const matchesSkill =
                activeSkill === "All" ||
                (dev.skills || []).some(
                    (s) => s.toLowerCase() === activeSkill.toLowerCase()
                );

            return matchesSearch && matchesAvailability && matchesSkill;
        });

        return [...list].sort((a, b) => {
            if (sortBy === "available") {
                return Number(Boolean(b.available)) - Number(Boolean(a.available));
            }
            if (sortBy === "projects") {
                return (b.projectsCount || 0) - (a.projectsCount || 0);
            }
            if (sortBy === "newest") {
                return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            }
            const ma = computeSkillMatch(mySkills, a.skills || []);
            const mb = computeSkillMatch(mySkills, b.skills || []);
            return (
                mb.matched - ma.matched ||
                Number(Boolean(b.available)) - Number(Boolean(a.available))
            );
        });
    }, [
        developers,
        debouncedSearch,
        availableOnly,
        activeSkill,
        sortBy,
        user?.skills,
    ]);

    const resetFilters = () => {
        setSearch("");
        setAvailableOnly(false);
        setActiveSkill("All");
    };

    return (
        <div className="space-y-6">
            <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                    Talent directory
                </p>
                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Discover Developers
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                    Find collaborators filtered by stack, role, and live
                    availability.
                </p>
            </div>

            {/* Filter Toolbar */}
            <div className="surface-card space-y-4 rounded-2xl p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        shortcut="/"
                        placeholder="Search developers by name, role, or skill..."
                        className="flex-1"
                    />

                    <label className="inline-flex cursor-pointer select-none items-center gap-3 rounded-xl border border-white/[0.09] bg-[#07080B] px-4 py-2.5 text-sm text-zinc-300 transition hover:border-white/[0.18]">
                        <input
                            type="checkbox"
                            checked={availableOnly}
                            onChange={(e) => setAvailableOnly(e.target.checked)}
                            className="sr-only"
                        />
                        <span
                            className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition ${
                                availableOnly ? "bg-emerald-500" : "bg-zinc-700"
                            }`}
                        >
                            <span
                                className={`mt-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                                    availableOnly
                                        ? "translate-x-4.5"
                                        : "translate-x-0.5"
                                }`}
                            />
                        </span>
                        <span className="whitespace-nowrap text-xs font-medium">
                            Available only
                        </span>
                    </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1.5 font-mono text-[11px] text-zinc-600">
                            skill:
                        </span>
                        {skillFilters.map((skill) => (
                            <SkillBadge
                                key={skill}
                                skill={skill}
                                active={
                                    activeSkill.toLowerCase() ===
                                    skill.toLowerCase()
                                }
                                onClick={() => setActiveSkill(skill)}
                            />
                        ))}
                    </div>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label="Sort developers"
                        className="rounded-xl border border-white/[0.09] bg-[#07080B] px-3 py-1.5 text-xs font-medium text-zinc-300 outline-none transition focus:border-blue-500/70"
                    >
                        <option value="match">Sort: Best Match</option>
                        <option value="available">Sort: Available First</option>
                        <option value="projects">Sort: Most Projects</option>
                        <option value="newest">Sort: Newest</option>
                    </select>
                </div>
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="font-mono">
                    {dataLoading
                        ? "syncing..."
                        : `${filteredDevelopers.length} ${
                              filteredDevelopers.length === 1
                                  ? "developer"
                                  : "developers"
                          }`}
                </span>
                {(search || availableOnly || activeSkill !== "All") && (
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="font-medium text-blue-400 hover:text-blue-300"
                    >
                        Reset filters
                    </button>
                )}
            </div>

            {dataLoading && developers.length === 0 ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <DeveloperCardSkeleton key={i} />
                    ))}
                </div>
            ) : filteredDevelopers.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title={
                        developers.length === 0
                            ? "No developers found"
                            : "No developers match your filters"
                    }
                    description="Try broadening your search term or toggling off the availability filter."
                    actionLabel={
                        search || availableOnly || activeSkill !== "All"
                            ? "Clear Filters"
                            : undefined
                    }
                    onAction={
                        search || availableOnly || activeSkill !== "All"
                            ? resetFilters
                            : undefined
                    }
                />
            ) : (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredDevelopers.map((dev, index) => (
                        <div
                            key={dev._id}
                            style={{
                                animationDelay: `${Math.min(index * 40, 240)}ms`,
                            }}
                            className="animate-fade-up h-full"
                        >
                            <DeveloperCard
                                developer={dev}
                                isCurrentUser={dev._id === user?._id}
                                userSkills={user?.skills || []}
                                isOnline={onlineUserIds.includes(dev._id)}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Developers;
