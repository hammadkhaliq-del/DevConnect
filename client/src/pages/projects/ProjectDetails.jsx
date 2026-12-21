import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    ExternalLink,
    Users,
    Calendar,
    CheckCircle2,
    Send,
    MessageSquare,
    Trash2,
    Edit3,
    Share2,
    UserMinus,
    LogOut,
    Bookmark,
    Plus,
    Circle,
    Clock,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import EmptyState from "../../components/common/EmptyState";
import { ProjectDetailsSkeleton } from "../../components/common/Skeleton";
import Modal from "../../components/ui/Modal";
import EditProjectModal from "../../components/ui/EditProjectModal";
import ConfirmModal from "../../components/ui/ConfirmModal";
import SkillBadge from "../../components/ui/SkillBadge";
import githubIcon from "../../assets/GitHub.svg";
import { projectsAPI } from "../../services/api";
import {
    extractId,
    formatShortDate,
    getAvatarTone,
    getInitials,
    getStatusMeta,
} from "../../utils/helpers";

function ProjectDetails() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const {
        user,
        requests,
        dataLoading,
        getProjectById,
        getDeveloperById,
        applyToProject,
        removeProjectMember,
        addProjectMilestone,
        updateProjectMilestone,
        deleteProjectMilestone,
        toggleSavedProject,
        deleteProject,
    } = useAuth();
    const { showToast } = useToast();

    const cachedProject = getProjectById(projectId);
    const [fetchedProject, setFetchedProject] = useState(null);
    const [fetchDoneForId, setFetchDoneForId] = useState("");

    const needsFetch = Boolean(!cachedProject && projectId);
    const fetching = needsFetch && fetchDoneForId !== projectId;

    const [applyOpen, setApplyOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [roleApplied, setRoleApplied] = useState("");
    const [message, setMessage] = useState("");
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [removingMemberId, setRemovingMemberId] = useState("");
    const [confirmState, setConfirmState] = useState(null);
    const [milestoneInput, setMilestoneInput] = useState("");
    const [addingMilestone, setAddingMilestone] = useState(false);

    useEffect(() => {
        if (!needsFetch) return;
        let active = true;
        projectsAPI
            .getById(projectId)
            .then((res) => {
                if (!active) return;
                const p = res.data;
                setFetchedProject({
                    ...p,
                    owner: p.owner && typeof p.owner === "object" ? p.owner : null,
                    ownerId: extractId(p.owner),
                    members: Array.isArray(p.members)
                        ? p.members.map((m) =>
                              m && typeof m === "object"
                                  ? { userId: m._id, user: m, role: m.role }
                                  : { userId: extractId(m), user: null, role: "Contributor" }
                          )
                        : [],
                });
            })
            .catch(() => {
                if (active) setFetchedProject(null);
            })
            .finally(() => {
                if (active) setFetchDoneForId(projectId);
            });

        return () => {
            active = false;
        };
    }, [projectId, needsFetch]);

    const project = cachedProject || fetchedProject;
    const myId = user?._id;

    if (fetching || (dataLoading && !project)) {
        return <ProjectDetailsSkeleton />;
    }

    if (!project) {
        return (
            <div className="space-y-4">
                <Link
                    to="/projects"
                    className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
                >
                    <ArrowLeft size={16} />
                    Back to Projects
                </Link>
                <EmptyState
                    title="Project not found"
                    description="This project may have been deleted or the URL is invalid."
                    actionLabel="Browse Projects"
                    onAction={() => navigate("/projects")}
                />
            </div>
        );
    }

    const owner = project.owner || getDeveloperById(project.ownerId);
    const isOwner = Boolean(myId && project.ownerId === myId);
    const isMember = Boolean(
        myId &&
            (isOwner || project.members?.some((m) => m.userId === myId))
    );
    const hasApplied = Boolean(
        myId &&
            requests.some(
                (r) =>
                    r.projectId === project._id &&
                    r.applicantId === myId &&
                    r.status === "pending"
            )
    );

    const statusMeta = getStatusMeta(project.status);
    const members = project.members || [];
    const maxMembers = project.maxMembers || 5;
    const fillPct = Math.min(
        100,
        Math.round((members.length / maxMembers) * 100)
    );
    const isFull =
        members.length >= maxMembers || project.status === "completed";
    const isSaved = (user?.savedProjects || [])
        .map(extractId)
        .includes(project._id);
    const milestones = project.milestones || [];
    const doneMilestones = milestones.filter((m) => m.status === "done").length;

    const handleToggleSave = async () => {
        try {
            const saved = await toggleSavedProject(project._id);
            showToast(saved ? "Project saved!" : "Removed from saved.", {
                type: "info",
            });
        } catch (err) {
            showToast(err.message || "Could not update bookmark.", {
                type: "error",
            });
        }
    };

    const handleAddMilestone = async (e) => {
        e.preventDefault();
        if (!milestoneInput.trim() || addingMilestone) return;
        setAddingMilestone(true);
        try {
            const updated = await addProjectMilestone(
                project._id,
                milestoneInput.trim()
            );
            setFetchedProject(updated);
            setMilestoneInput("");
            showToast("Milestone added!", { type: "success" });
        } catch (err) {
            showToast(err.message || "Could not add milestone.", {
                type: "error",
            });
        } finally {
            setAddingMilestone(false);
        }
    };

    const handleCycleMilestone = async (milestone) => {
        const nextStatus =
            milestone.status === "todo"
                ? "in-progress"
                : milestone.status === "in-progress"
                  ? "done"
                  : "todo";
        try {
            const updated = await updateProjectMilestone(
                project._id,
                milestone._id,
                { status: nextStatus }
            );
            setFetchedProject(updated);
        } catch (err) {
            showToast(err.message || "Could not update milestone.", {
                type: "error",
            });
        }
    };

    const handleDeleteMilestone = async (milestoneId) => {
        try {
            const updated = await deleteProjectMilestone(
                project._id,
                milestoneId
            );
            setFetchedProject(updated);
        } catch (err) {
            showToast(err.message || "Could not delete milestone.", {
                type: "error",
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const nextErrors = {};
        if (!roleApplied.trim()) {
            nextErrors.roleApplied =
                "Please enter the role you are applying for.";
        }
        if (!message.trim() || message.trim().length < 10) {
            nextErrors.message =
                "Write a short pitch (at least 10 characters).";
        }
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setSubmitting(true);
        try {
            await applyToProject(project._id, {
                roleApplied: roleApplied.trim(),
                message: message.trim(),
            });
            showToast("Application sent!", { type: "success" });
            setApplyOpen(false);
            setRoleApplied("");
            setMessage("");
        } catch (err) {
            showToast(err.message || "Could not submit application.", {
                type: "error",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = () => {
        setConfirmState({
            type: "delete-project",
            title: "Delete this project?",
            message: `"${project.title}" and all associated requests and milestones will be permanently removed.`,
            confirmLabel: "Delete Project",
        });
    };

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showToast("Project link copied!", { type: "success" });
        } catch {
            showToast("Could not copy link.", { type: "error" });
        }
    };

    const handleRemoveMember = (memberId, memberName, isLeaving = false) => {
        setConfirmState({
            type: "remove-member",
            memberId,
            memberName,
            isLeaving,
            title: isLeaving ? "Leave this team?" : `Remove ${memberName}?`,
            message: isLeaving
                ? `You will be removed from "${project.title}".`
                : `${memberName} will be removed from "${project.title}".`,
            confirmLabel: isLeaving ? "Leave Team" : "Remove Member",
        });
    };

    const executeConfirm = async () => {
        if (!confirmState) return;
        if (confirmState.type === "delete-project") {
            setDeleting(true);
            try {
                await deleteProject(project._id);
                showToast("Project deleted.", { type: "info" });
                setConfirmState(null);
                navigate("/projects");
            } catch (err) {
                showToast(err.message || "Could not delete project.", {
                    type: "error",
                });
                setDeleting(false);
            }
            return;
        }

        if (confirmState.type === "remove-member") {
            const { memberId, memberName, isLeaving } = confirmState;
            setRemovingMemberId(memberId);
            try {
                const updated = await removeProjectMember(
                    project._id,
                    memberId
                );
                setFetchedProject(updated);
                showToast(
                    isLeaving
                        ? "You left the project team."
                        : `Removed ${memberName} from the team.`,
                    { type: "info" }
                );
                setConfirmState(null);
            } catch (err) {
                showToast(err.message || "Could not update team roster.", {
                    type: "error",
                });
            } finally {
                setRemovingMemberId("");
            }
        }
    };

    return (
        <div className="space-y-6">
            <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
            >
                <ArrowLeft size={15} />
                Back to Projects
            </Link>

            {/* Spec Sheet Hero */}
            <section className="surface-card rounded-2xl p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${statusMeta.className}`}
                            >
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`}
                                />
                                {statusMeta.label}
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-500">
                                <Calendar size={13} />
                                {formatShortDate(project.createdAt) || "Recent"}
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400">
                                <Users size={13} className="text-zinc-500" />
                                {members.length}/{maxMembers} filled
                            </span>
                        </div>

                        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                            {project.title}
                        </h1>

                        <p className="max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                            {project.description}
                        </p>

                        <div className="flex flex-wrap gap-2 pt-1">
                            {(project.skills || []).map((skill) => (
                                <SkillBadge
                                    key={skill}
                                    skill={skill}
                                    onClick={() =>
                                        navigate(
                                            `/projects?skill=${encodeURIComponent(
                                                skill
                                            )}`
                                        )
                                    }
                                />
                            ))}
                        </div>
                    </div>

                    <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:w-48 lg:flex-col">
                        {isMember ? (
                            <Button variant="success" disabled>
                                <CheckCircle2 size={15} />
                                Team Member
                            </Button>
                        ) : hasApplied ? (
                            <Button variant="secondary" disabled>
                                <CheckCircle2
                                    size={15}
                                    className="text-amber-400"
                                />
                                Request Sent
                            </Button>
                        ) : isFull ? (
                            <Button variant="secondary" disabled>
                                Roster Full
                            </Button>
                        ) : (
                            <Button onClick={() => setApplyOpen(true)}>
                                <Send size={15} />
                                Apply to Join
                            </Button>
                        )}

                        {project.repoUrl && (
                            <a
                                href={project.repoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#07080B] px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-white/[0.2] hover:text-white"
                            >
                                <img
                                    src={githubIcon}
                                    alt="GitHub"
                                    className="h-4 w-4"
                                />
                                Repository
                                <ExternalLink
                                    size={13}
                                    className="text-zinc-500"
                                />
                            </a>
                        )}

                        {isOwner && (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setEditOpen(true)}
                            >
                                <Edit3 size={14} />
                                Edit Project
                            </Button>
                        )}

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleToggleSave}
                        >
                            <Bookmark
                                size={14}
                                className={
                                    isSaved
                                        ? "fill-amber-300 text-amber-300"
                                        : ""
                                }
                            />
                            {isSaved ? "Saved" : "Save Project"}
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleCopyLink}
                        >
                            <Share2 size={14} />
                            Share Link
                        </Button>

                        {isMember && !isOwner && (
                            <Button
                                variant="danger"
                                size="sm"
                                disabled={removingMemberId === myId}
                                onClick={() =>
                                    handleRemoveMember(myId, user?.fullName, true)
                                }
                            >
                                <LogOut size={14} />
                                Leave Team
                            </Button>
                        )}

                        {isOwner && (
                            <Button
                                variant="danger"
                                size="sm"
                                disabled={deleting}
                                onClick={handleDelete}
                            >
                                <Trash2 size={14} />
                                {deleting ? "Deleting..." : "Delete Project"}
                            </Button>
                        )}
                    </div>
                </div>
            </section>

            {/* Body Grid */}
            <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                    <section className="surface-card rounded-2xl p-6">
                        <h2 className="font-display text-lg font-semibold text-white">
                            Problem Statement
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                            {project.problemStatement || project.description}
                        </p>
                    </section>

                    {/* Project Milestones / Mini Task Board */}
                    <section className="surface-card rounded-2xl p-6">
                        <div className="mb-4 flex items-center justify-between gap-2">
                            <div>
                                <h2 className="font-display text-lg font-semibold text-white">
                                    Milestones
                                </h2>
                                <p className="mt-0.5 text-xs text-zinc-500">
                                    {milestones.length > 0
                                        ? `${doneMilestones}/${milestones.length} completed · click status to cycle`
                                        : "Track key tasks and shipping checkpoints."}
                                </p>
                            </div>
                        </div>

                        {isMember && (
                            <form
                                onSubmit={handleAddMilestone}
                                className="mb-4 flex gap-2"
                            >
                                <input
                                    type="text"
                                    value={milestoneInput}
                                    onChange={(e) =>
                                        setMilestoneInput(e.target.value)
                                    }
                                    placeholder="Add a milestone or task (e.g. Deploy staging API)..."
                                    className="flex-1 rounded-xl border border-white/[0.09] bg-[#07080B] px-3.5 py-2 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-blue-500/70"
                                />
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={
                                        !milestoneInput.trim() ||
                                        addingMilestone
                                    }
                                >
                                    <Plus size={14} />
                                    Add
                                </Button>
                            </form>
                        )}

                        {milestones.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-white/[0.08] bg-[#07080B] px-4 py-6 text-center text-xs text-zinc-500">
                                No milestones added yet.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {milestones.map((m) => {
                                    const Icon =
                                        m.status === "done"
                                            ? CheckCircle2
                                            : m.status === "in-progress"
                                              ? Clock
                                              : Circle;
                                    const badge =
                                        m.status === "done"
                                            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                                            : m.status === "in-progress"
                                              ? "border-amber-500/25 bg-amber-500/10 text-amber-300"
                                              : "border-white/[0.08] bg-white/[0.03] text-zinc-400";
                                    const label =
                                        m.status === "done"
                                            ? "Done"
                                            : m.status === "in-progress"
                                              ? "In Progress"
                                              : "To Do";

                                    return (
                                        <div
                                            key={m._id}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#07080B] px-3.5 py-2.5"
                                        >
                                            <button
                                                type="button"
                                                disabled={!isMember}
                                                onClick={() =>
                                                    handleCycleMilestone(m)
                                                }
                                                className="flex min-w-0 flex-1 items-center gap-2.5 text-left disabled:cursor-default"
                                            >
                                                <Icon
                                                    size={16}
                                                    className={`shrink-0 ${
                                                        m.status === "done"
                                                            ? "text-emerald-400"
                                                            : m.status ===
                                                                "in-progress"
                                                              ? "text-amber-400"
                                                              : "text-zinc-500"
                                                    }`}
                                                />
                                                <span
                                                    className={`truncate text-sm ${
                                                        m.status === "done"
                                                            ? "text-zinc-500 line-through"
                                                            : "text-zinc-200"
                                                    }`}
                                                >
                                                    {m.title}
                                                </span>
                                            </button>

                                            <div className="flex shrink-0 items-center gap-2">
                                                <span
                                                    className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${badge}`}
                                                >
                                                    {label}
                                                </span>
                                                {isMember && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDeleteMilestone(
                                                                m._id
                                                            )
                                                        }
                                                        aria-label="Delete milestone"
                                                        className="rounded p-1 text-zinc-600 transition hover:bg-rose-500/10 hover:text-rose-400"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    <section className="surface-card rounded-2xl p-6">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="font-display text-lg font-semibold text-white">
                                Team Roster
                            </h2>
                            <span className="font-mono text-xs text-zinc-400">
                                {members.length} / {maxMembers}
                            </span>
                        </div>
                        <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                                className="animate-bar-grow h-full rounded-full bg-blue-500 transition-all duration-500"
                                style={{ width: `${fillPct}%` }}
                            />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {members.map((member) => {
                                const dev =
                                    member.user ||
                                    getDeveloperById(member.userId);
                                const name = dev?.fullName || "Team Member";
                                const isLead =
                                    member.userId === project.ownerId;
                                return (
                                    <div
                                        key={member.userId}
                                        className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#07080B] p-3.5 transition hover:border-white/[0.18]"
                                    >
                                        <Link
                                            to={
                                                member.userId === myId
                                                    ? "/profile/me"
                                                    : `/profile/${member.userId}`
                                            }
                                            className="flex min-w-0 flex-1 items-center gap-3"
                                        >
                                            <div
                                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br text-xs font-bold ${getAvatarTone(
                                                    name
                                                )}`}
                                            >
                                                {getInitials(name)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="truncate text-sm font-semibold text-zinc-100">
                                                        {name}
                                                    </p>
                                                    {isLead && (
                                                        <span className="rounded bg-blue-500/15 px-1.5 py-0.5 font-mono text-[9px] uppercase text-blue-300">
                                                            Lead
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="truncate text-xs text-zinc-500">
                                                    {dev?.role || member.role}
                                                </p>
                                            </div>
                                        </Link>

                                        {isOwner && !isLead && (
                                            <button
                                                type="button"
                                                disabled={
                                                    removingMemberId ===
                                                    member.userId
                                                }
                                                onClick={() =>
                                                    handleRemoveMember(
                                                        member.userId,
                                                        name,
                                                        false
                                                    )
                                                }
                                                title={`Remove ${name}`}
                                                aria-label={`Remove ${name}`}
                                                className="shrink-0 rounded-lg p-1.5 text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-40"
                                            >
                                                <UserMinus size={15} />
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>

                <aside className="lg:col-span-4">
                    <section className="surface-card rounded-2xl p-6">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                            Project Lead
                        </p>
                        <div className="mt-4 flex items-center gap-3.5">
                            <div
                                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br font-display text-sm font-bold ${getAvatarTone(
                                    owner?.fullName || "Lead"
                                )}`}
                            >
                                {getInitials(owner?.fullName || "Lead")}
                            </div>
                            <div className="min-w-0">
                                <Link
                                    to={
                                        owner?._id === myId
                                            ? "/profile/me"
                                            : `/profile/${project.ownerId}`
                                    }
                                    className="block truncate font-display text-base font-semibold text-white hover:text-blue-400"
                                >
                                    {owner?.fullName || "Project Lead"}
                                </Link>
                                <p className="truncate text-xs text-zinc-400">
                                    {owner?.role || "Developer"}
                                </p>
                            </div>
                        </div>

                        {owner?.bio && (
                            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                                {owner.bio}
                            </p>
                        )}

                        <div className="mt-5 flex flex-col gap-2">
                            <Link
                                to={
                                    owner?._id === myId
                                        ? "/profile/me"
                                        : `/profile/${project.ownerId}`
                                }
                                className="inline-flex w-full items-center justify-center rounded-xl border border-white/[0.1] bg-[#07080B] px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-white/[0.2] hover:text-white"
                            >
                                View Profile
                            </Link>
                            {owner?._id !== myId && (
                                <Link
                                    to={`/messages?user=${project.ownerId}`}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
                                >
                                    <MessageSquare size={15} />
                                    Message Lead
                                </Link>
                            )}
                        </div>
                    </section>
                </aside>
            </div>

            <Modal
                isOpen={applyOpen}
                onClose={() => setApplyOpen(false)}
                title={`Apply to ${project.title}`}
                subtitle="Introduce yourself and explain how you can contribute."
            >
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <Input
                        label="Role Applying For"
                        value={roleApplied}
                        onChange={(e) => {
                            setRoleApplied(e.target.value);
                            setErrors((prev) => ({ ...prev, roleApplied: "" }));
                        }}
                        placeholder="e.g. Full-Stack Engineer, ML Developer"
                        error={errors.roleApplied}
                    />

                    <Input
                        label="Short Pitch Message"
                        type="textarea"
                        value={message}
                        onChange={(e) => {
                            setMessage(e.target.value);
                            setErrors((prev) => ({ ...prev, message: "" }));
                        }}
                        placeholder="Share relevant tech experience, past builds, or availability..."
                        error={errors.message}
                    />

                    <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                        <Button
                            variant="ghost"
                            onClick={() => setApplyOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? "Sending..." : "Submit Request"}
                        </Button>
                    </div>
                </form>
            </Modal>

            <EditProjectModal
                isOpen={editOpen}
                onClose={() => setEditOpen(false)}
                project={project}
                onUpdated={(updated) => setFetchedProject(updated)}
            />

            <ConfirmModal
                isOpen={Boolean(confirmState)}
                onClose={() => setConfirmState(null)}
                onConfirm={executeConfirm}
                title={confirmState?.title}
                message={confirmState?.message}
                confirmLabel={confirmState?.confirmLabel}
                loading={deleting || Boolean(removingMemberId)}
            />
        </div>
    );
}

export default ProjectDetails;
