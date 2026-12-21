import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Plus,
    FolderKanban,
    UserPlus,
    Users,
    MessageSquare,
    Check,
    X,
    ArrowUpRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import { DashboardSkeleton } from "../../components/common/Skeleton";
import CreateProjectModal from "../../components/ui/CreateProjectModal";
import ConfirmModal from "../../components/ui/ConfirmModal";
import SkillBadge from "../../components/ui/SkillBadge";
import {
    formatRelativeTime,
    getAvatarTone,
    getInitials,
    getStatusMeta,
} from "../../utils/helpers";

function Dashboard() {
    const {
        user,
        projects,
        requests,
        developers,
        unreadCount,
        dataLoading,
        respondToRequest,
        withdrawRequest,
        getDeveloperById,
        getProjectById,
    } = useAuth();
    const { showToast } = useToast();
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [actingRequestId, setActingRequestId] = useState("");
    const [withdrawTargetId, setWithdrawTargetId] = useState("");
    const [requestTab, setRequestTab] = useState("incoming");

    const myId = user?._id;

    const myProjects = useMemo(
        () =>
            projects.filter(
                (p) =>
                    p.ownerId === myId ||
                    p.members?.some((m) => m.userId === myId)
            ),
        [projects, myId]
    );

    const myOwnedProjectIds = useMemo(
        () =>
            new Set(
                projects.filter((p) => p.ownerId === myId).map((p) => p._id)
            ),
        [projects, myId]
    );

    const incomingRequests = useMemo(
        () =>
            requests.filter(
                (r) =>
                    r.status === "pending" && myOwnedProjectIds.has(r.projectId)
            ),
        [requests, myOwnedProjectIds]
    );

    const myApplications = useMemo(
        () => requests.filter((r) => r.applicantId === myId),
        [requests, myId]
    );

    const connectionsCount = useMemo(
        () => Math.max(0, developers.filter((d) => d._id !== myId).length),
        [developers, myId]
    );

    if (dataLoading && projects.length === 0 && developers.length === 0) {
        return <DashboardSkeleton />;
    }

    const stats = [
        {
            label: "Active Projects",
            value: myProjects.filter((p) => p.status !== "completed").length,
            icon: FolderKanban,
            accent: "text-blue-400 border-blue-500/25 bg-blue-500/10",
            to: "/projects",
        },
        {
            label: "Pending Requests",
            value: incomingRequests.length,
            icon: UserPlus,
            accent: "text-amber-400 border-amber-500/25 bg-amber-500/10",
            to: "#requests",
        },
        {
            label: "Developers",
            value: connectionsCount,
            icon: Users,
            accent: "text-emerald-400 border-emerald-500/25 bg-emerald-500/10",
            to: "/developers",
        },
        {
            label: "Unread Messages",
            value: unreadCount,
            icon: MessageSquare,
            accent: "text-sky-400 border-sky-500/25 bg-sky-500/10",
            to: "/messages",
        },
    ];

    const handleRequestAction = async (reqId, status, applicantName) => {
        setActingRequestId(reqId);
        try {
            await respondToRequest(reqId, status);
            if (status === "accepted") {
                showToast(`${applicantName} joined your project team!`, {
                    type: "success",
                });
            } else {
                showToast(`Declined request from ${applicantName}.`, {
                    type: "info",
                });
            }
        } catch (err) {
            showToast(err.message || "Action failed.", { type: "error" });
        } finally {
            setActingRequestId("");
        }
    };

    const handleWithdraw = (reqId) => {
        setWithdrawTargetId(reqId);
    };

    const confirmWithdraw = async () => {
        if (!withdrawTargetId) return;
        const reqId = withdrawTargetId;
        setActingRequestId(reqId);
        try {
            await withdrawRequest(reqId);
            showToast("Application withdrawn.", { type: "info" });
            setWithdrawTargetId("");
        } catch (err) {
            showToast(err.message || "Could not withdraw application.", {
                type: "error",
            });
        } finally {
            setActingRequestId("");
        }
    };

    const firstName = (user?.fullName || "Developer").split(" ")[0];

    return (
        <div className="space-y-6">
            {/* Welcome Command Header */}
            <section className="surface-card relative overflow-hidden rounded-2xl p-6 sm:p-7">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-blue-600/10 blur-[80px]"
                />
                <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                            Overview
                        </p>
                        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            Welcome back, {firstName}
                        </h1>
                        <p className="mt-1 text-sm text-zinc-400">
                            Manage your active builds, review incoming join
                            requests, and keep your team moving.
                        </p>
                    </div>

                    <Button
                        onClick={() => setCreateModalOpen(true)}
                        className="shrink-0"
                    >
                        <Plus size={16} />
                        Post a Project
                    </Button>
                </div>
            </section>

            {/* KPI Strip */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(({ label, value, icon: Icon, accent, to }, index) => {
                    const cardContent = (
                        <div
                            style={{ animationDelay: `${index * 45}ms` }}
                            className="animate-fade-up surface-card surface-card-hover flex items-center justify-between rounded-2xl p-5"
                        >
                            <div>
                                <p className="text-xs font-medium text-zinc-500">
                                    {label}
                                </p>
                                <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-white">
                                    {value}
                                </p>
                            </div>
                            <div
                                className={`flex h-11 w-11 items-center justify-center rounded-xl border ${accent}`}
                            >
                                <Icon size={19} />
                            </div>
                        </div>
                    );

                    return to.startsWith("#") ? (
                        <a key={label} href={to}>
                            {cardContent}
                        </a>
                    ) : (
                        <Link key={label} to={to}>
                            {cardContent}
                        </Link>
                    );
                })}
            </section>

            {/* Two-Column Workspace */}
            <div className="grid gap-6 lg:grid-cols-12">
                {/* Left: My Projects */}
                <section className="space-y-4 lg:col-span-7">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-semibold text-white">
                            My Projects
                        </h2>
                        <Link
                            to="/projects"
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 transition hover:text-blue-300"
                        >
                            Explore all
                            <ArrowUpRight size={13} />
                        </Link>
                    </div>

                    {myProjects.length === 0 ? (
                        <EmptyState
                            icon={FolderKanban}
                            title="No active projects yet"
                            description="Post your first project idea or apply to join an open team."
                            actionLabel="Post a Project"
                            onAction={() => setCreateModalOpen(true)}
                        />
                    ) : (
                        <div className="space-y-3">
                            {myProjects.map((project) => {
                                const statusMeta = getStatusMeta(project.status);
                                const isOwner = project.ownerId === myId;
                                const memberCount = project.members?.length || 1;
                                const maxMembers = project.maxMembers || 5;
                                const fillPct = Math.min(
                                    100,
                                    Math.round((memberCount / maxMembers) * 100)
                                );
                                return (
                                    <div
                                        key={project._id}
                                        className="surface-card surface-card-hover rounded-2xl p-5"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.className}`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`}
                                                    />
                                                    {statusMeta.label}
                                                </span>
                                                {isOwner && (
                                                    <span className="rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-medium text-blue-300">
                                                        Lead
                                                    </span>
                                                )}
                                            </div>
                                            <span className="font-mono text-xs text-zinc-400">
                                                {memberCount}/{maxMembers}
                                            </span>
                                        </div>

                                        <Link
                                            to={`/projects/${project._id}`}
                                            className="mt-3 block font-display text-base font-semibold text-zinc-100 transition hover:text-white"
                                        >
                                            {project.title}
                                        </Link>
                                        <p className="mt-1.5 line-clamp-2 text-sm text-zinc-400">
                                            {project.description}
                                        </p>

                                        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                                            <div
                                                className="animate-bar-grow h-full rounded-full bg-blue-500 transition-all duration-500"
                                                style={{ width: `${fillPct}%` }}
                                            />
                                        </div>

                                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex flex-wrap gap-1.5">
                                                {(project.skills || [])
                                                    .slice(0, 3)
                                                    .map((skill) => (
                                                        <SkillBadge
                                                            key={skill}
                                                            skill={skill}
                                                            size="xs"
                                                        />
                                                    ))}
                                            </div>
                                            <Link
                                                to={`/projects/${project._id}`}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                                            >
                                                Open
                                                <ArrowUpRight size={13} />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Right: Collaboration Requests & My Applications */}
                <section id="requests" className="space-y-4 lg:col-span-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0B0D12] p-1">
                            <button
                                type="button"
                                onClick={() => setRequestTab("incoming")}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                    requestTab === "incoming"
                                        ? "bg-white/[0.1] text-white"
                                        : "text-zinc-400 hover:text-zinc-200"
                                }`}
                            >
                                Incoming
                                <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                                    {incomingRequests.length}
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setRequestTab("outgoing")}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                    requestTab === "outgoing"
                                        ? "bg-white/[0.1] text-white"
                                        : "text-zinc-400 hover:text-zinc-200"
                                }`}
                            >
                                My Applications
                                <span className="rounded-full bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                                    {myApplications.length}
                                </span>
                            </button>
                        </div>
                    </div>

                    {requestTab === "incoming" ? (
                        incomingRequests.length === 0 ? (
                            <EmptyState
                                icon={UserPlus}
                                title="Inbox clear"
                                description="Incoming join requests for projects you lead will appear here."
                            />
                        ) : (
                            <div className="space-y-3">
                                {incomingRequests.map((req) => {
                                    const applicant =
                                        req.applicant ||
                                        getDeveloperById(req.applicantId);
                                    const project =
                                        req.project ||
                                        getProjectById(req.projectId);
                                    const applicantName =
                                        applicant?.fullName || "Developer";
                                    const isBusy = actingRequestId === req._id;

                                    return (
                                        <div
                                            key={req._id}
                                            className="surface-card rounded-2xl p-4"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div
                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br text-xs font-bold ${getAvatarTone(
                                                        applicantName
                                                    )}`}
                                                >
                                                    {getInitials(applicantName)}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <Link
                                                            to={`/profile/${req.applicantId}`}
                                                            className="truncate text-sm font-semibold text-white hover:text-blue-400"
                                                        >
                                                            {applicantName}
                                                        </Link>
                                                        <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                                                            {formatRelativeTime(
                                                                req.createdAt
                                                            )}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 text-xs text-zinc-400">
                                                        Role:{" "}
                                                        <span className="font-medium text-zinc-200">
                                                            {req.roleApplied}
                                                        </span>{" "}
                                                        ·{" "}
                                                        <Link
                                                            to={`/projects/${req.projectId}`}
                                                            className="text-blue-400 hover:underline"
                                                        >
                                                            {project?.title ||
                                                                "Project"}
                                                        </Link>
                                                    </p>
                                                </div>
                                            </div>

                                            {req.message && (
                                                <p className="mt-3 rounded-xl border border-white/[0.06] bg-[#07080B] p-3 text-xs leading-relaxed text-zinc-300">
                                                    &ldquo;{req.message}&rdquo;
                                                </p>
                                            )}

                                            <div className="mt-3.5 flex items-center gap-2">
                                                <Button
                                                    variant="success"
                                                    size="sm"
                                                    disabled={isBusy}
                                                    className="flex-1"
                                                    onClick={() =>
                                                        handleRequestAction(
                                                            req._id,
                                                            "accepted",
                                                            applicantName
                                                        )
                                                    }
                                                >
                                                    <Check size={14} />
                                                    Accept
                                                </Button>
                                                <Button
                                                    variant="danger"
                                                    size="sm"
                                                    disabled={isBusy}
                                                    className="flex-1"
                                                    onClick={() =>
                                                        handleRequestAction(
                                                            req._id,
                                                            "rejected",
                                                            applicantName
                                                        )
                                                    }
                                                >
                                                    <X size={14} />
                                                    Decline
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )
                    ) : myApplications.length === 0 ? (
                        <EmptyState
                            icon={FolderKanban}
                            title="No applications yet"
                            description="Explore open projects and apply to join a team that matches your stack."
                        />
                    ) : (
                        <div className="space-y-3">
                            {myApplications.map((req) => {
                                const project =
                                    req.project || getProjectById(req.projectId);
                                const isBusy = actingRequestId === req._id;
                                const badgeClass =
                                    req.status === "accepted"
                                        ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                                        : req.status === "rejected"
                                          ? "border-rose-500/25 bg-rose-500/10 text-rose-300"
                                          : "border-amber-500/25 bg-amber-500/10 text-amber-300";

                                return (
                                    <div
                                        key={req._id}
                                        className="surface-card rounded-2xl p-4"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <Link
                                                    to={`/projects/${req.projectId}`}
                                                    className="block truncate font-display text-sm font-semibold text-white hover:text-blue-400"
                                                >
                                                    {project?.title || "Project"}
                                                </Link>
                                                <p className="mt-0.5 text-xs text-zinc-400">
                                                    Applied as{" "}
                                                    <span className="text-zinc-200">
                                                        {req.roleApplied}
                                                    </span>
                                                </p>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${badgeClass}`}
                                            >
                                                {req.status}
                                            </span>
                                        </div>

                                        {req.message && (
                                            <p className="mt-3 rounded-xl border border-white/[0.06] bg-[#07080B] p-3 text-xs leading-relaxed text-zinc-400">
                                                &ldquo;{req.message}&rdquo;
                                            </p>
                                        )}

                                        <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
                                            <span className="font-mono">
                                                {formatRelativeTime(req.createdAt)}
                                            </span>
                                            {req.status === "pending" && (
                                                <Button
                                                    variant="danger"
                                                    size="sm"
                                                    disabled={isBusy}
                                                    onClick={() =>
                                                        handleWithdraw(req._id)
                                                    }
                                                >
                                                    Withdraw
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>

            <CreateProjectModal
                isOpen={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
            />

            <ConfirmModal
                isOpen={Boolean(withdrawTargetId)}
                onClose={() => setWithdrawTargetId("")}
                onConfirm={confirmWithdraw}
                title="Withdraw application?"
                message="Your pending application will be removed. You can always re-apply later if the role is still open."
                confirmLabel="Withdraw"
                loading={Boolean(
                    withdrawTargetId && actingRequestId === withdrawTargetId
                )}
            />
        </div>
    );
}

export default Dashboard;
