import { useState } from "react";
import Modal from "./Modal";
import Input from "../common/Input";
import Button from "../common/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const INITIAL_FORM = {
    title: "",
    description: "",
    problemStatement: "",
    skills: "",
    status: "open",
    maxMembers: "5",
    repoUrl: "",
};

function CreateProjectModal({ isOpen, onClose, onCreated }) {
    const { createProject } = useAuth();
    const { showToast } = useToast();
    const [form, setForm] = useState(INITIAL_FORM);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const validate = () => {
        const nextErrors = {};
        if (!form.title.trim() || form.title.trim().length < 3) {
            nextErrors.title = "Project title must be at least 3 characters.";
        }
        if (!form.description.trim() || form.description.trim().length < 15) {
            nextErrors.description =
                "Please add a short description (at least 15 characters).";
        }
        const parsedSkills = form.skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        if (parsedSkills.length === 0) {
            nextErrors.skills =
                "Add at least one tech stack tag (comma-separated).";
        }
        const max = Number(form.maxMembers);
        if (Number.isNaN(max) || max < 2 || max > 20) {
            nextErrors.maxMembers = "Team size must be between 2 and 20.";
        }
        if (
            form.repoUrl.trim() &&
            !/^https?:\/\/.+/i.test(form.repoUrl.trim())
        ) {
            nextErrors.repoUrl =
                "Repository URL must start with http:// or https://.";
        }
        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setSubmitting(true);
        try {
            const parsedSkills = form.skills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);

            const created = await createProject({
                title: form.title.trim(),
                description: form.description.trim(),
                problemStatement:
                    form.problemStatement.trim() || form.description.trim(),
                skills: parsedSkills,
                status: form.status,
                maxMembers: Number(form.maxMembers),
                repoUrl: form.repoUrl.trim(),
            });

            showToast("Project created!", { type: "success" });
            setForm(INITIAL_FORM);
            setErrors({});
            onCreated?.(created);
            onClose?.();
        } catch (err) {
            showToast(err.message || "Could not create project.", {
                type: "error",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = () => {
        setErrors({});
        onClose?.();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Post a New Project"
            subtitle="Define what you're building, your stack, and open team slots."
            size="lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <Input
                    label="Project Title"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Real-Time Code Review Assistant"
                    error={errors.title}
                />

                <Input
                    label="Short Description"
                    name="description"
                    type="textarea"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="What are you building and who are you looking for?"
                    error={errors.description}
                />

                <Input
                    label="Problem Statement (Optional)"
                    name="problemStatement"
                    type="textarea"
                    value={form.problemStatement}
                    onChange={handleChange}
                    placeholder="Explain the core problem your project solves..."
                    className="min-h-[80px]"
                />

                <Input
                    label="Tech Stack"
                    name="skills"
                    value={form.skills}
                    onChange={handleChange}
                    placeholder="React, Node.js, Python, AI/ML"
                    hint="Separate technologies with commas."
                    error={errors.skills}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-300">
                            Project Status
                        </label>
                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-white/[0.09] bg-[#07080B] px-3.5 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-blue-500/70"
                        >
                            <option value="open">Open</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>

                    <Input
                        label="Max Team Size"
                        name="maxMembers"
                        type="number"
                        min={2}
                        max={20}
                        value={form.maxMembers}
                        onChange={handleChange}
                        error={errors.maxMembers}
                    />
                </div>

                <Input
                    label="GitHub Repository URL (Optional)"
                    name="repoUrl"
                    value={form.repoUrl}
                    onChange={handleChange}
                    placeholder="https://github.com/username/repo"
                    error={errors.repoUrl}
                />

                <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                    <Button variant="ghost" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={submitting}>
                        {submitting ? "Publishing..." : "Publish Project"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

export default CreateProjectModal;
