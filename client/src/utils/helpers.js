export const TECH_STACK_FILTERS = [
    "All",
    "React",
    "Node.js",
    "Python",
    "AI/ML",
    "TypeScript",
    "Docker",
];

const AVATAR_PALETTES = [
    "from-blue-500/25 to-indigo-500/15 text-blue-300 border-blue-400/25",
    "from-emerald-500/25 to-teal-500/15 text-emerald-300 border-emerald-400/25",
    "from-amber-500/25 to-orange-500/15 text-amber-300 border-amber-400/25",
    "from-rose-500/25 to-pink-500/15 text-rose-300 border-rose-400/25",
    "from-sky-500/25 to-cyan-500/15 text-sky-300 border-sky-400/25",
    "from-violet-500/25 to-fuchsia-500/15 text-violet-300 border-violet-400/25",
];

export function getAvatarTone(seed = "") {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
        hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

export function getInitials(name = "") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "DC";
    return parts
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");
}

export function formatRelativeTime(isoString) {
    if (!isoString) return "";
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(isoString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
    });
}

export function formatShortDate(isoString) {
    if (!isoString) return "";
    return new Date(isoString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export function getStatusMeta(status) {
    switch (status) {
        case "open":
            return {
                label: "Open",
                dot: "bg-emerald-400",
                className:
                    "border border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
            };
        case "in-progress":
            return {
                label: "In Progress",
                dot: "bg-amber-400",
                className:
                    "border border-amber-500/25 bg-amber-500/10 text-amber-300",
            };
        case "completed":
            return {
                label: "Completed",
                dot: "bg-zinc-400",
                className:
                    "border border-white/10 bg-white/[0.04] text-zinc-400",
            };
        default:
            return {
                label: status || "Open",
                dot: "bg-emerald-400",
                className:
                    "border border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
            };
    }
}

export function extractId(value) {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value._id || value.id || "";
}

export function computeSkillMatch(userSkills = [], targetSkills = []) {
    if (!Array.isArray(userSkills) || !Array.isArray(targetSkills)) {
        return { matched: 0, total: 0, ratio: 0, sharedSkills: [] };
    }
    const mine = new Set(
        userSkills.map((s) => String(s).trim().toLowerCase()).filter(Boolean)
    );
    const cleanedTarget = targetSkills
        .map((s) => String(s).trim())
        .filter(Boolean);

    if (mine.size === 0 || cleanedTarget.length === 0) {
        return {
            matched: 0,
            total: cleanedTarget.length,
            ratio: 0,
            sharedSkills: [],
        };
    }

    const sharedSkills = cleanedTarget.filter((s) =>
        mine.has(s.toLowerCase())
    );
    return {
        matched: sharedSkills.length,
        total: cleanedTarget.length,
        ratio: sharedSkills.length / cleanedTarget.length,
        sharedSkills,
    };
}
