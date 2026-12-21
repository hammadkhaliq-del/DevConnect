function SkillBadge({
    skill,
    active = false,
    onClick,
    size = "sm",
    className = "",
}) {
    const sizeClasses =
        size === "xs"
            ? "px-2 py-0.5 text-[11px]"
            : "px-2.5 py-1 text-xs";

    const colorClasses = active
        ? "border border-blue-500/40 bg-blue-500/15 text-blue-300"
        : "border border-white/[0.07] bg-white/[0.03] text-zinc-300";

    if (onClick) {
        return (
            <button
                type="button"
                onClick={onClick}
                className={`inline-flex items-center rounded-lg font-mono font-medium transition ${sizeClasses} ${colorClasses} ${
                    active
                        ? "hover:bg-blue-500/25"
                        : "hover:border-white/[0.16] hover:bg-white/[0.07] hover:text-white"
                } ${className}`}
            >
                {skill}
            </button>
        );
    }

    return (
        <span
            className={`inline-flex items-center rounded-md font-mono font-medium ${sizeClasses} ${colorClasses} ${className}`}
        >
            {skill}
        </span>
    );
}

export default SkillBadge;
