import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    MapPin,
    Globe,
    Link2,
    Edit3,
    MessageSquare,
    FolderKanban,
    Calendar,
    Share2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import EmptyState from "../../components/common/EmptyState";
import { ProfileSkeleton } from "../../components/common/Skeleton";
import Modal from "../../components/ui/Modal";
import SkillBadge from "../../components/ui/SkillBadge";
import ProjectCard from "../../components/ui/ProjectCard";
import githubIcon from "../../assets/GitHub.svg";
import { usersAPI } from "../../services/api";
import { getAvatarTone, getInitials } from "../../utils/helpers";

function Profile() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const { user, projects, dataLoading, getDeveloperById, updateProfile } =
        useAuth();
    const { showToast } = useToast();

    const isOwnProfile = !userId || userId === "me" || userId === user?._id;
    const cachedProfile = isOwnProfile ? user : getDeveloperById(userId);
    const [fetchedProfile, setFetchedProfile] = useState(null);
    const [fetchDoneForId, setFetchDoneForId] = useState("");

    const needsFetch = Boolean(!isOwnProfile && !cachedProfile && userId);
    const fetching = needsFetch && fetchDoneForId !== userId;

    useEffect(() => {
        if (!needsFetch) return;
        let active = true;
        usersAPI
            .getById(userId)
            .then((res) => {
                if (active) setFetchedProfile(res.data);
            })
            .catch(() => {
                if (active) setFetchedProfile(null);
            })
            .finally(() => {
                if (active) setFetchDoneForId(userId);
            });
        return () => {
            active = false;
        };
    }, [userId, needsFetch]);

    const profile = cachedProfile || fetchedProfile;

    const [editOpen, setEditOpen] = useState(false);
    const [form, setForm] = useState({
        fullName: "",
        role: "",
        location: "",
        bio: "",
        skills: "",
        githubUrl: "",
        linkedinUrl: "",
        portfolioUrl: "",
        available: true,
    });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    const userProjects = useMemo(() => {
        if (!profile) return [];
        return projects.filter(
            (p) =>
                p.ownerId === profile._id ||
                p.members?.some((m) => m.userId === profile._id)
        );
    }, [projects, profile]);

    if (fetching || (dataLoading && !profile)) {
        return <ProfileSkeleton />;
    }

    if (!profile) {
        return (
            <EmptyState
                title="Developer profile not found"
                description="This developer account does not exist or may have been removed."
                actionLabel="Browse Developers"
                onAction={() => navigate("/developers")}
            />
        );
    }

    const openEditModal = () => {
        setForm({
            fullName: profile.fullName || "",
            role: profile.role || "",
            location: profile.location || "",
            bio: profile.bio || "",
            skills: (profile.skills || []).join(", "),
            githubUrl: profile.githubUrl || "",
            linkedinUrl: profile.linkedinUrl || "",
            portfolioUrl: profile.portfolioUrl || "",
            available: Boolean(profile.available),
        });
        setErrors({});
        setEditOpen(true);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const validateUrl = (url) =>
        !url.trim() || /^https?:\/\/.+/i.test(url.trim());

    const handleSave = async (e) => {
        e.preventDefault();
        const nextErrors = {};
        if (!form.fullName.trim() || form.fullName.trim().length < 2) {
            nextErrors.fullName = "Full name is required.";
        }
        if (!form.role.trim()) {
            nextErrors.role = "Please add your role or headline.";
        }
        if (!validateUrl(form.githubUrl)) {
            nextErrors.githubUrl = "Enter a valid URL starting with https://";
        }
        if (!validateUrl(form.linkedinUrl)) {
            nextErrors.linkedinUrl = "Enter a valid URL starting with https://";
        }
        if (!validateUrl(form.portfolioUrl)) {
            nextErrors.portfolioUrl = "Enter a valid URL starting with https://";
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setSaving(true);
        try {
            const parsedSkills = form.skills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);

            await updateProfile({
                fullName: form.fullName.trim(),
                role: form.role.trim(),
                location: form.location.trim(),
                bio: form.bio.trim(),
                skills: parsedSkills,
                githubUrl: form.githubUrl.trim(),
                linkedinUrl: form.linkedinUrl.trim(),
                portfolioUrl: form.portfolioUrl.trim(),
                available: form.available,
            });
            showToast("Profile updated!", { type: "success" });
            setEditOpen(false);
        } catch (err) {
            showToast(err.message || "Could not update profile.", {
                type: "error",
            });
        } finally {
            setSaving(false);
        }
    };

    const joinedDate = profile.createdAt;
    const joinedLabel = joinedDate
        ? new Date(joinedDate).toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
          })
        : "Member";

    return (
        <div className="space-y-6">
            {/* Profile Sheet */}
            <section className="surface-card overflow-hidden rounded-2xl">
                {/* Architectural Grid Banner */}
                <div className="relative h-36 overflow-hidden border-b border-white/[0.06] bg-[#0A0C10] bg-grid sm:h-40">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-blue-600/15 blur-[80px]"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-1/4 h-36 w-56 rounded-full bg-emerald-500/10 blur-[80px]"
                    />
                </div>

                <div className="relative z-10 px-6 pb-6 sm:px-8">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                            <div className="-mt-12 h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-[#0E1016] bg-[#0E1016] shadow-xl sm:-mt-14">
                                <div
                                    className={`flex h-full w-full items-center justify-center rounded-xl border bg-gradient-to-br font-display text-2xl font-bold ${getAvatarTone(
                                        profile.fullName
                                    )}`}
                                >
                                    {getInitials(profile.fullName)}
                                </div>
                            </div>
                            <div className="pb-1 sm:pt-3">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h1 className="font-display text-2xl font-bold text-white">
                                        {profile.fullName}
                                    </h1>
                                    {profile.available ? (
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                                            <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                            Available
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[11px] font-medium text-zinc-500">
                                            Busy
                                        </span>
                                    )}
                                </div>
                                <p className="mt-1 text-sm text-zinc-300">
                                    {profile.role}
                                </p>
                                <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                                    {profile.location && (
                                        <span className="inline-flex items-center gap-1">
                                            <MapPin size={12} />
                                            {profile.location}
                                        </span>
                                    )}
                                    <span className="inline-flex items-center gap-1 font-mono">
                                        <Calendar size={12} />
                                        Joined {joinedLabel}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5 sm:pb-1">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={async () => {
                                    try {
                                        const url = `${window.location.origin}/profile/${profile._id}`;
                                        await navigator.clipboard.writeText(url);
                                        showToast("Profile link copied!", {
                                            type: "success",
                                        });
                                    } catch {
                                        showToast("Could not copy link.", {
                                            type: "error",
                                        });
                                    }
                                }}
                            >
                                <Share2 size={14} />
                                Share
                            </Button>
                            {isOwnProfile ? (
                                <Button onClick={openEditModal}>
                                    <Edit3 size={15} />
                                    Edit Profile
                                </Button>
                            ) : (
                                <Link
                                    to={`/messages?user=${profile._id}`}
                                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
                                >
                                    <MessageSquare size={15} />
                                    Message
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 grid gap-6 border-t border-white/[0.06] pt-6 lg:grid-cols-12">
                        <div className="lg:col-span-8">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                                About
                            </p>
                            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                                {profile.bio ||
                                    "No bio added yet."}
                            </p>
                        </div>

                        <div className="lg:col-span-4">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                                Links
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                                {profile.githubUrl && (
                                    <a
                                        href={profile.githubUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#07080B] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.18] hover:text-white"
                                    >
                                        <img
                                            src={githubIcon}
                                            alt="GitHub"
                                            className="h-3.5 w-3.5"
                                        />
                                        GitHub
                                    </a>
                                )}
                                {profile.linkedinUrl && (
                                    <a
                                        href={profile.linkedinUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#07080B] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.18] hover:text-white"
                                    >
                                        <Link2 size={13} />
                                        LinkedIn
                                    </a>
                                )}
                                {profile.portfolioUrl && (
                                    <a
                                        href={profile.portfolioUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#07080B] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.18] hover:text-white"
                                    >
                                        <Globe size={13} />
                                        Portfolio
                                    </a>
                                )}
                                {!profile.githubUrl &&
                                    !profile.linkedinUrl &&
                                    !profile.portfolioUrl && (
                                        <span className="text-xs text-zinc-600">
                                            No links added yet.
                                        </span>
                                    )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Skills Matrix */}
            <section
                style={{ animationDelay: "70ms" }}
                className="animate-fade-up surface-card rounded-2xl p-6"
            >
                <h2 className="font-display text-lg font-semibold text-white">
                    Skills Matrix
                </h2>
                {profile.skills?.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                        {profile.skills.map((skill) => (
                            <SkillBadge
                                key={skill}
                                skill={skill}
                                onClick={() =>
                                    navigate(
                                        `/developers?skill=${encodeURIComponent(
                                            skill
                                        )}`
                                    )
                                }
                            />
                        ))}
                    </div>
                ) : (
                    <p className="mt-2 text-sm text-zinc-500">
                        No skills listed yet.
                    </p>
                )}
            </section>

            {/* Projects Showcase */}
            <section
                style={{ animationDelay: "140ms" }}
                className="animate-fade-up space-y-4"
            >
                <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-white">
                        Projects Showcase{" "}
                        <span className="font-mono text-sm font-normal text-zinc-500">
                            ({userProjects.length})
                        </span>
                    </h2>
                    <Link
                        to="/projects"
                        className="text-xs font-medium text-blue-400 hover:text-blue-300"
                    >
                        Explore all projects
                    </Link>
                </div>

                {userProjects.length === 0 ? (
                    <EmptyState
                        icon={FolderKanban}
                        title="No projects yet"
                        description={
                            isOwnProfile
                                ? "Post a project or apply to join a team to showcase your work here."
                                : `${profile.fullName} hasn't joined any projects yet.`
                        }
                    />
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {userProjects.map((proj) => (
                            <ProjectCard
                                key={proj._id}
                                project={proj}
                                isMember={isOwnProfile}
                                userSkills={user?.skills || []}
                            />
                        ))}
                    </div>
                )}
            </section>

            <Modal
                isOpen={editOpen}
                onClose={() => setEditOpen(false)}
                title="Edit Profile"
                subtitle="Keep your skills, availability, and links up to date."
                size="lg"
            >
                <form onSubmit={handleSave} className="space-y-4" noValidate>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Full Name"
                            name="fullName"
                            value={form.fullName}
                            onChange={handleChange}
                            error={errors.fullName}
                        />
                        <Input
                            label="Role / Headline"
                            name="role"
                            value={form.role}
                            onChange={handleChange}
                            placeholder="e.g. Full-Stack Developer"
                            error={errors.role}
                        />
                    </div>

                    <Input
                        label="Location"
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="e.g. Lahore, PK"
                    />

                    <Input
                        label="Bio"
                        name="bio"
                        type="textarea"
                        value={form.bio}
                        onChange={handleChange}
                        placeholder="Tell collaborators what you love building..."
                    />

                    <Input
                        label="Skills"
                        name="skills"
                        value={form.skills}
                        onChange={handleChange}
                        placeholder="React, Node.js, TypeScript, MongoDB"
                        hint="Separate skills with commas."
                    />

                    <div className="grid gap-4 sm:grid-cols-3">
                        <Input
                            label="GitHub URL"
                            name="githubUrl"
                            value={form.githubUrl}
                            onChange={handleChange}
                            placeholder="https://github.com/..."
                            error={errors.githubUrl}
                        />
                        <Input
                            label="LinkedIn URL"
                            name="linkedinUrl"
                            value={form.linkedinUrl}
                            onChange={handleChange}
                            placeholder="https://linkedin.com/in/..."
                            error={errors.linkedinUrl}
                        />
                        <Input
                            label="Portfolio URL"
                            name="portfolioUrl"
                            value={form.portfolioUrl}
                            onChange={handleChange}
                            placeholder="https://yourname.dev"
                            error={errors.portfolioUrl}
                        />
                    </div>

                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/[0.09] bg-[#07080B] p-3.5 text-sm text-zinc-300">
                        <input
                            type="checkbox"
                            name="available"
                            checked={form.available}
                            onChange={handleChange}
                            className="h-4 w-4 rounded border-white/20 bg-zinc-900 text-blue-600 focus:ring-blue-500"
                        />
                        <span>
                            Available for collaboration &amp; new projects
                        </span>
                    </label>

                    <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                        <Button
                            variant="ghost"
                            onClick={() => setEditOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={saving}>
                            {saving ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

export default Profile;
