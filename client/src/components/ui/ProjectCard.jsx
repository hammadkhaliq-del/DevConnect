import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, Bookmark, Sparkles } from "lucide-react";
import SkillBadge from "./SkillBadge";
import githubIcon from "../../assets/GitHub.svg";
import {
    computeSkillMatch,
    getAvatarTone,
    getInitials,
    getStatusMeta,
} from "../../utils/helpers";

function ProjectCard({
    project,
    onRequestJoin,
    hasApplied = false,
    isMember = false,
    userSkills = [],
    isSaved = false,
    onToggleSave,
}) {
    const navigate = useNavigate();
    const statusMeta = getStatusMeta(project.status);
    const memberCount = Array.isArray(project.members)
        ? project.members.length
        : project.memberCount || 1;
    const maxMembers = project.maxMembers || 5;
    const fillPct = Math.min(100, Math.round((memberCount / maxMembers) * 100));
    const isFull = memberCount >= maxMembers || project.status === "completed";
    const ownerName = project.owner?.fullName || "Project Lead";
    const ownerTone = getAvatarTone(ownerName);

    const match = computeSkillMatch(userSkills, project.skills || []);

    return (
        <article className="surface-card surface-card-hover group flex h-full flex-col rounded-2xl p-5">
            {/* Status + Match + Repo + Bookmark */}
            <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.className}`}
                    >
                        <span
                            className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot} ${
                                project.status === "open" ? "live-dot" : ""
                            }`}
                        />
                        {statusMeta.label}
                    </span>

                    {match.matched > 0 && (
                        <span
                            title={`Matches your skills: ${match.sharedSkills.join(", ")}`}
                            className="inline-flex items-center gap-1 rounded-full border border-blue-500/25 bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-blue-300"
                        >
                            <Sparkles size={10} />
                            {match.matched}/{match.total} match
                        </span>
                    )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                    {onToggleSave && (
                        <button
                            type="button"
                            onClick={() => onToggleSave(project._id)}
                            aria-label={
                                isSaved ? "Remove bookmark" : "Save project"
                            }
                            title={isSaved ? "Saved" : "Save project"}
                            className={`rounded-lg border p-1.5 transition ${
                                isSaved
                                    ? "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
                                    : "border-transparent text-zinc-500 hover:border-white/[0.1] hover:bg-white/[0.04] hover:text-zinc-200"
                            }`}
                        >
                            <Bookmark
                                size={14}
                                className={isSaved ? "fill-current" : ""}
                            />
                        </button>
                    )}

                    {project.repoUrl && (
                        <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} GitHub repository`}
                            className="rounded-lg border border-transparent p-1.5 opacity-55 transition hover:border-white/[0.1] hover:bg-white/[0.04] hover:opacity-100"
                        >
                            <img
                                src={githubIcon}
                                alt="GitHub"
                                className="h-4 w-4"
                            />
                        </a>
                    )}
                </div>
            </div>

            {/* Title & Description */}
            <Link
                to={`/projects/${project._id}`}
                className="font-display text-[17px] font-semibold leading-snug text-zinc-100 transition group-hover:text-white"
            >
                {project.title}
            </Link>

            <p className="mt-2 line-clamp-2 min-h-[40px] text-sm leading-relaxed text-zinc-400">
                {project.description}
            </p>

            {/* Clickable Skill Stack */}
            <div className="mt-4 flex flex-wrap gap-1.5">
                {(project.skills || []).slice(0, 4).map((skill) => (
                    <SkillBadge
                        key={skill}
                        skill={skill}
                        size="xs"
                        onClick={() =>
                            navigate(
                                `/projects?skill=${encodeURIComponent(skill)}`
                            )
                        }
                    />
                ))}
                {(project.skills || []).length > 4 && (
                    <span className="inline-flex items-center rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 font-mono text-[11px] text-zinc-500">
                        +{project.skills.length - 4}
                    </span>
                )}
            </div>

            {/* Capacity Meter */}
            <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="text-zinc-500">Team capacity</span>
                    <span className="font-mono font-medium text-zinc-300">
                        {memberCount}/{maxMembers}
                    </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                        className={`animate-bar-grow h-full rounded-full transition-all duration-500 ${
                            isFull
                                ? "bg-zinc-500"
                                : project.status === "in-progress"
                                  ? "bg-amber-400"
                                  : "bg-blue-500"
                        }`}
                        style={{ width: `${fillPct}%` }}
                    />
                </div>
            </div>

            {/* Footer */}
            <div className="mt-auto pt-4">
                <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
                    <div className="flex min-w-0 items-center gap-2">
                        <div
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border bg-gradient-to-br text-[10px] font-bold ${ownerTone}`}
                        >
                            {getInitials(ownerName)}
                        </div>
                        <span className="truncate text-xs text-zinc-400">
                            {ownerName}
                        </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        {isMember ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                                <CheckCircle2 size={13} />
                                Joined
                            </span>
                        ) : hasApplied ? (
                            <span className="text-[11px] font-medium text-amber-400">
                                Pending
                            </span>
                        ) : onRequestJoin && !isFull ? (
                            <button
                                type="button"
                                onClick={() => onRequestJoin(project)}
                                className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-[11px] font-medium text-blue-300 transition hover:bg-blue-600 hover:text-white"
                            >
                                Apply
                            </button>
                        ) : null}

                        <Link
                            to={`/projects/${project._id}`}
                            className="group/btn inline-flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-white/[0.16] hover:bg-white/[0.07] hover:text-white"
                        >
                            View
                            <ArrowUpRight
                                size={12}
                                className="transition-transform duration-150 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                            />
                        </Link>
                    </div>
                </div>
            </div>
        </article>
    );
}

export default ProjectCard;
