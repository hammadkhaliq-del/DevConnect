import { Link, useNavigate } from "react-router-dom";
import {
    Globe,
    MessageSquare,
    MapPin,
    FolderKanban,
    Sparkles,
} from "lucide-react";
import SkillBadge from "./SkillBadge";
import githubIcon from "../../assets/GitHub.svg";
import {
    computeSkillMatch,
    getAvatarTone,
    getInitials,
} from "../../utils/helpers";

function DeveloperCard({
    developer,
    isCurrentUser = false,
    userSkills = [],
    isOnline = false,
}) {
    const navigate = useNavigate();
    const initials = getInitials(developer.fullName);
    const tone = getAvatarTone(developer.fullName || developer._id);
    const topSkills = (developer.skills || []).slice(0, 4);
    const profileHref = isCurrentUser
        ? "/profile/me"
        : `/profile/${developer._id}`;
    const match = !isCurrentUser
        ? computeSkillMatch(userSkills, developer.skills || [])
        : { matched: 0, total: 0, sharedSkills: [] };

    return (
        <article className="surface-card surface-card-hover flex h-full flex-col rounded-2xl p-5">
            {/* Header */}
            <div className="flex items-start gap-3.5">
                <div
                    className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br font-display text-sm font-bold ${tone}`}
                >
                    {initials}
                    {isOnline && (
                        <span
                            title="Online now"
                            className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0E1016] bg-emerald-400"
                        />
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <Link
                            to={profileHref}
                            className="truncate font-display text-base font-semibold text-zinc-100 transition hover:text-white"
                        >
                            {developer.fullName}
                        </Link>
                        {isCurrentUser && (
                            <span className="rounded border border-white/[0.1] bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-zinc-400">
                                You
                            </span>
                        )}
                    </div>
                    <p className="truncate text-xs text-zinc-400">
                        {developer.role || "Software Developer"}
                    </p>
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] text-zinc-500">
                        {developer.location && (
                            <span className="inline-flex items-center gap-1 truncate">
                                <MapPin size={11} />
                                {developer.location}
                            </span>
                        )}
                        {typeof developer.projectsCount === "number" && (
                            <span className="inline-flex items-center gap-1 font-mono">
                                <FolderKanban size={11} />
                                {developer.projectsCount}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Availability + Skill Match */}
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                {developer.available ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                        <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Open to Collaborate
                    </span>
                ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[11px] font-medium text-zinc-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                        Currently Busy
                    </span>
                )}

                {match.matched > 0 && (
                    <span
                        title={`Shared skills: ${match.sharedSkills.join(", ")}`}
                        className="inline-flex items-center gap-1 rounded-full border border-blue-500/25 bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-blue-300"
                    >
                        <Sparkles size={10} />
                        {match.matched} shared
                    </span>
                )}
            </div>

            {/* Bio */}
            <p className="mt-3 line-clamp-2 min-h-[40px] text-sm leading-relaxed text-zinc-400">
                {developer.bio || "Engineer building projects on DevConnect."}
            </p>

            {/* Clickable Skills */}
            <div className="mt-4 flex flex-wrap gap-1.5">
                {topSkills.length > 0 ? (
                    topSkills.map((skill) => (
                        <SkillBadge
                            key={skill}
                            skill={skill}
                            size="xs"
                            onClick={() =>
                                navigate(
                                    `/developers?skill=${encodeURIComponent(
                                        skill
                                    )}`
                                )
                            }
                        />
                    ))
                ) : (
                    <span className="font-mono text-[11px] text-zinc-600">
                        No skills listed yet
                    </span>
                )}
            </div>

            {/* Footer */}
            <div className="mt-auto pt-5">
                <div className="flex items-center justify-between border-t border-white/[0.06] pt-3.5">
                    <div className="flex items-center gap-1">
                        {developer.githubUrl && (
                            <a
                                href={developer.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="GitHub profile"
                                className="rounded-lg p-1.5 opacity-55 transition hover:bg-white/[0.05] hover:opacity-100"
                            >
                                <img
                                    src={githubIcon}
                                    alt="GitHub"
                                    className="h-4 w-4"
                                />
                            </a>
                        )}
                        {developer.portfolioUrl && (
                            <a
                                href={developer.portfolioUrl}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Portfolio website"
                                className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/[0.05] hover:text-zinc-100"
                            >
                                <Globe size={15} />
                            </a>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {!isCurrentUser && (
                            <Link
                                to={`/messages?user=${developer._id}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/[0.18] hover:bg-white/[0.07] hover:text-white"
                            >
                                <MessageSquare size={12} />
                                Message
                            </Link>
                        )}
                        <Link
                            to={profileHref}
                            className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-white"
                        >
                            Profile
                        </Link>
                    </div>
                </div>
            </div>
        </article>
    );
}

export default DeveloperCard;
