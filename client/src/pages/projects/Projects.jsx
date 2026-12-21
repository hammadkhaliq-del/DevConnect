import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, FolderKanban, Bookmark } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import useDebounce from "../../hooks/useDebounce";
import SearchBar from "../../components/common/SearchBar";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import Input from "../../components/common/Input";
import { ProjectCardSkeleton } from "../../components/common/Skeleton";
import Modal from "../../components/ui/Modal";
import SkillBadge from "../../components/ui/SkillBadge";
import ProjectCard from "../../components/ui/ProjectCard";
import CreateProjectModal from "../../components/ui/CreateProjectModal";
import {
    TECH_STACK_FILTERS,
    computeSkillMatch,
    extractId,
} from "../../utils/helpers";

const STATUS_FILTERS = [
    { value: "all", label: "All" },
    { value: "open", label: "Open" },
    { value: "in-progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "saved", label: "Saved" },
];

function Projects() {
    const [searchParams] = useSearchParams();
    const {
        user,
        projects,
        requests,
        dataLoading,
        applyToProject,
        toggleSavedProject,
    } = useAuth();
    const { showToast } = useToast();

    const [search, setSearch] = useState(searchParams.get("search") || "");
    const [activeSkill, setActiveSkill] = useState(
        searchParams.get("skill") || "All"
    );
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortBy, setSortBy] = useState("newest");
    const [createOpen, setCreateOpen] = useState(false);

    const [applyTarget, setApplyTarget] = useState(null);
    const [roleApplied, setRoleApplied] = useState("");
    const [pitch, setPitch] = useState("");
    const [applyErrors, setApplyErrors] = useState({});
    const [applying, setApplying] = useState(false);

    const debouncedSearch = useDebounce(search, 200);
    const myId = user?._id;
    const savedIds = useMemo(
        () => new Set((user?.savedProjects || []).map(extractId)),
        [user?.savedProjects]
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

    const appliedProjectIds = useMemo(
        () =>
            new Set(
                requests
                    .filter(
                        (r) => r.applicantId === myId && r.status === "pending"
                    )
                    .map((r) => r.projectId)
            ),
        [requests, myId]
    );

    const filteredProjects = useMemo(() => {
        const query = debouncedSearch.trim().toLowerCase();
        const mySkills = user?.skills || [];

        const list = projects.filter((proj) => {
            const matchesSearch =
                !query ||
                proj.title.toLowerCase().includes(query) ||
                proj.description.toLowerCase().includes(query) ||
                (proj.skills || []).some((s) =>
                    s.toLowerCase().includes(query)
                );

            const matchesSkill =
                activeSkill === "All" ||
                (proj.skills || []).some(
                    (s) => s.toLowerCase() === activeSkill.toLowerCase()
                );

            const matchesStatus =
                statusFilter === "all"
                    ? true
                    : statusFilter === "saved"
                      ? savedIds.has(proj._id)
                      : proj.status === statusFilter;

            return matchesSearch && matchesSkill && matchesStatus;
        });

        return [...list].sort((a, b) => {
            if (sortBy === "match") {
                const ma = computeSkillMatch(mySkills, a.skills || []);
                const mb = computeSkillMatch(mySkills, b.skills || []);
                return mb.matched - ma.matched || mb.ratio - ma.ratio;
            }
            if (sortBy === "open-spots") {
                const spotsA = Math.max(
                    0,
                    (a.maxMembers || 5) - (a.members?.length || 0)
                );
                const spotsB = Math.max(
                    0,
                    (b.maxMembers || 5) - (b.members?.length || 0)
                );
                return spotsB - spotsA;
            }
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });
    }, [
        projects,
        debouncedSearch,
        activeSkill,
        statusFilter,
        savedIds,
        sortBy,
        user?.skills,
    ]);

    const handleToggleSave = async (projectId) => {
        try {
            const saved = await toggleSavedProject(projectId);
            showToast(saved ? "Project saved!" : "Removed from saved.", {
                type: "info",
            });
        } catch (err) {
            showToast(err.message || "Could not update bookmark.", {
                type: "error",
            });
        }
    };

    const resetFilters = () => {
        setSearch("");
        setActiveSkill("All");
        setStatusFilter("all");
    };

    const openApplyModal = (project) => {
        setApplyTarget(project);
        setRoleApplied("");
        setPitch("");
        setApplyErrors({});
    };

    const handleApplySubmit = async (e) => {
        e.preventDefault();
        const nextErrors = {};
        if (!roleApplied.trim()) {
            nextErrors.roleApplied =
                "Please specify the role you are applying for.";
        }
        if (!pitch.trim() || pitch.trim().length < 10) {
            nextErrors.pitch = "Add a short pitch (at least 10 characters).";
        }
        setApplyErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setApplying(true);
        try {
            await applyToProject(applyTarget._id, {
                roleApplied: roleApplied.trim(),
                message: pitch.trim(),
            });
            showToast("Application sent!", { type: "success" });
            setApplyTarget(null);
        } catch (err) {
            showToast(err.message || "Could not send application.", {
                type: "error",
            });
        } finally {
            setApplying(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                        Project feed
                    </p>
                    <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        Explore Projects
                    </h1>
                    <p className="mt-1 text-sm text-zinc-400">
                        Join live builds matching your stack or pitch a new
                        project to the community.
                    </p>
                </div>

                <Button
                    onClick={() => setCreateOpen(true)}
                    className="shrink-0"
                >
                    <Plus size={16} />
                    New Project
                </Button>
            </div>

            {/* Filter Toolbar */}
            <div className="surface-card space-y-4 rounded-2xl p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        shortcut="/"
                        placeholder="Search projects by title, description, or tech stack..."
                        className="flex-1"
                    />

                    <div className="flex flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-[#07080B] p-1">
                        {STATUS_FILTERS.map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setStatusFilter(opt.value)}
                                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                        statusFilter === opt.value
                                            ? "bg-white/[0.1] text-white"
                                            : "text-zinc-500 hover:text-zinc-200"
                                    }`}
                                >
                                    {opt.value === "saved" && (
                                        <Bookmark size={12} />
                                    )}
                                    {opt.label}
                                </button>
                        ))}
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1.5 font-mono text-[11px] text-zinc-600">
                            stack:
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
                        aria-label="Sort projects"
                        className="rounded-xl border border-white/[0.09] bg-[#07080B] px-3 py-1.5 text-xs font-medium text-zinc-300 outline-none transition focus:border-blue-500/70"
                    >
                        <option value="newest">Sort: Newest</option>
                        <option value="match">Sort: Best Match</option>
                        <option value="open-spots">Sort: Most Open Spots</option>
                    </select>
                </div>
            </div>

            {/* Count Row */}
            <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="font-mono">
                    {dataLoading
                        ? "syncing..."
                        : `${filteredProjects.length} ${
                              filteredProjects.length === 1
                                  ? "project"
                                  : "projects"
                          }`}
                </span>
                {(search || activeSkill !== "All" || statusFilter !== "all") && (
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="font-medium text-blue-400 hover:text-blue-300"
                    >
                        Reset filters
                    </button>
                )}
            </div>

            {/* Grid with Skeleton Framing */}
            {dataLoading && projects.length === 0 ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <ProjectCardSkeleton key={i} />
                    ))}
                </div>
            ) : filteredProjects.length === 0 ? (
                <EmptyState
                    icon={FolderKanban}
                    title={
                        projects.length === 0
                            ? "No projects in the database yet"
                            : "No matching projects"
                    }
                    description={
                        projects.length === 0
                            ? "Be the first developer to launch a project on DevConnect."
                            : "Try searching for a different keyword or resetting your filters."
                    }
                    actionLabel={
                        projects.length === 0 ? "Post a Project" : "Clear Filters"
                    }
                    onAction={
                        projects.length === 0
                            ? () => setCreateOpen(true)
                            : resetFilters
                    }
                />
            ) : (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredProjects.map((project, index) => {
                        const isMember =
                            project.ownerId === myId ||
                            project.members?.some((m) => m.userId === myId);
                        return (
                            <div
                                key={project._id}
                                style={{
                                    animationDelay: `${Math.min(index * 40, 240)}ms`,
                                }}
                                className="animate-fade-up h-full"
                            >
                                <ProjectCard
                                    project={project}
                                    isMember={isMember}
                                    hasApplied={appliedProjectIds.has(project._id)}
                                    onRequestJoin={openApplyModal}
                                    userSkills={user?.skills || []}
                                    isSaved={savedIds.has(project._id)}
                                    onToggleSave={handleToggleSave}
                                />
                            </div>
                        );
                    })}
                </div>
            )}

            <CreateProjectModal
                isOpen={createOpen}
                onClose={() => setCreateOpen(false)}
            />

            <Modal
                isOpen={Boolean(applyTarget)}
                onClose={() => setApplyTarget(null)}
                title={`Apply to ${applyTarget?.title || "Project"}`}
                subtitle="Tell the project lead what role you'd like to take on."
            >
                <form
                    onSubmit={handleApplySubmit}
                    className="space-y-4"
                    noValidate
                >
                    <Input
                        label="Desired Role"
                        value={roleApplied}
                        onChange={(e) => {
                            setRoleApplied(e.target.value);
                            setApplyErrors((prev) => ({
                                ...prev,
                                roleApplied: "",
                            }));
                        }}
                        placeholder="e.g. Frontend Developer, API Engineer"
                        error={applyErrors.roleApplied}
                    />
                    <Input
                        label="Short Pitch"
                        type="textarea"
                        value={pitch}
                        onChange={(e) => {
                            setPitch(e.target.value);
                            setApplyErrors((prev) => ({ ...prev, pitch: "" }));
                        }}
                        placeholder="Share relevant experience and how you can contribute..."
                        error={applyErrors.pitch}
                    />
                    <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
                        <Button
                            variant="ghost"
                            onClick={() => setApplyTarget(null)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={applying}>
                            {applying ? "Sending..." : "Send Application"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

export default Projects;
