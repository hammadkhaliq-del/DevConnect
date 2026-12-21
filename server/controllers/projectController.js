import Project from "../models/Project.js";
import CollaborationRequest from "../models/Request.js";

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getProjects(req, res, next) {
    try {
        const { search, skill, status, limit } = req.query;
        const filter = {};

        if (status && status !== "all") {
            filter.status = status;
        }

        if (skill && skill !== "All") {
            filter.skills = { $regex: new RegExp(`^${escapeRegex(skill)}$`, "i") };
        }

        if (search && search.trim()) {
            const regex = new RegExp(escapeRegex(search.trim()), "i");
            filter.$or = [
                { title: regex },
                { description: regex },
                { skills: regex },
            ];
        }

        let query = Project.find(filter)
            .populate(
                "owner",
                "fullName role location bio skills githubUrl portfolioUrl available"
            )
            .populate("members", "fullName role location skills available githubUrl")
            .sort({ createdAt: -1 });

        const parsedLimit = Number(limit);
        if (Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= 50) {
            query = query.limit(parsedLimit);
        }

        const projects = await query;

        res.json(projects);
    } catch (err) {
        next(err);
    }
}

export async function createProject(req, res, next) {
    try {
        const {
            title,
            description,
            problemStatement,
            skills,
            status,
            maxMembers,
            repoUrl,
        } = req.body;

        if (!title || !description) {
            return res
                .status(400)
                .json({ message: "Title and description are required." });
        }

        const parsedSkills = Array.isArray(skills)
            ? skills
            : typeof skills === "string"
              ? skills
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
              : [];

        const project = await Project.create({
            title: title.trim(),
            description: description.trim(),
            problemStatement: problemStatement?.trim() || description.trim(),
            skills: parsedSkills,
            status: status || "open",
            maxMembers: Number(maxMembers) || 5,
            repoUrl: repoUrl?.trim() || "",
            owner: req.user._id,
            members: [req.user._id],
        });

        const populated = await project.populate([
            { path: "owner", select: "fullName role bio skills" },
            { path: "members", select: "fullName role skills available" },
        ]);

        res.status(201).json(populated);
    } catch (err) {
        next(err);
    }
}

export async function getProjectById(req, res, next) {
    try {
        const project = await Project.findById(req.params.id)
            .populate("owner", "fullName role bio skills githubUrl portfolioUrl available")
            .populate("members", "fullName role skills available");

        if (!project) {
            return res.status(404).json({ message: "Project not found." });
        }

        res.json(project);
    } catch (err) {
        next(err);
    }
}

export async function updateProject(req, res, next) {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: "Project not found." });
        }

        if (project.owner.toString() !== req.user._id.toString()) {
            return res
                .status(403)
                .json({ message: "Only the project owner can edit this project." });
        }

        const allowed = [
            "title",
            "description",
            "problemStatement",
            "skills",
            "status",
            "maxMembers",
            "repoUrl",
        ];
        for (const field of allowed) {
            if (req.body[field] !== undefined) {
                if (field === "skills") {
                    project.skills = Array.isArray(req.body.skills)
                        ? req.body.skills
                              .map((s) => String(s).trim())
                              .filter(Boolean)
                        : typeof req.body.skills === "string"
                          ? req.body.skills
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean)
                          : project.skills;
                } else if (field === "maxMembers") {
                    const nextMax = Number(req.body.maxMembers);
                    if (
                        Number.isNaN(nextMax) ||
                        nextMax < project.members.length
                    ) {
                        return res.status(400).json({
                            message: `Max team size cannot be less than current members (${project.members.length}).`,
                        });
                    }
                    project.maxMembers = nextMax;
                } else {
                    project[field] =
                        typeof req.body[field] === "string"
                            ? req.body[field].trim()
                            : req.body[field];
                }
            }
        }

        await project.save();
        const populated = await project.populate([
            {
                path: "owner",
                select: "fullName role location bio skills githubUrl portfolioUrl available",
            },
            {
                path: "members",
                select: "fullName role location skills available githubUrl",
            },
        ]);
        res.json(populated);
    } catch (err) {
        next(err);
    }
}

export async function removeMember(req, res, next) {
    try {
        const { id, memberId } = req.params;
        const project = await Project.findById(id);
        if (!project) {
            return res.status(404).json({ message: "Project not found." });
        }

        const isOwner = project.owner.toString() === req.user._id.toString();
        const isSelf = memberId === req.user._id.toString();

        if (memberId === project.owner.toString()) {
            return res.status(400).json({
                message: "The project owner cannot be removed from the team.",
            });
        }

        if (!isOwner && !isSelf) {
            return res.status(403).json({
                message: "Only the project owner can remove another member.",
            });
        }

        const exists = project.members.some((m) => m.toString() === memberId);
        if (!exists) {
            return res
                .status(404)
                .json({ message: "Member is not part of this project." });
        }

        project.members = project.members.filter(
            (m) => m.toString() !== memberId
        );
        await project.save();

        const populated = await project.populate([
            {
                path: "owner",
                select: "fullName role location bio skills githubUrl portfolioUrl available",
            },
            {
                path: "members",
                select: "fullName role location skills available githubUrl",
            },
        ]);
        res.json(populated);
    } catch (err) {
        next(err);
    }
}

export async function deleteProject(req, res, next) {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: "Project not found." });
        }

        if (project.owner.toString() !== req.user._id.toString()) {
            return res
                .status(403)
                .json({ message: "Only the project owner can delete this project." });
        }

        await CollaborationRequest.deleteMany({ project: project._id });
        await project.deleteOne();

        res.json({ message: "Project deleted.", _id: project._id });
    } catch (err) {
        next(err);
    }
}

export async function applyToProject(req, res, next) {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: "Project not found." });
        }

        const isAlreadyMember = project.members.some(
            (id) => id.toString() === req.user._id.toString()
        );
        if (isAlreadyMember) {
            return res
                .status(400)
                .json({ message: "You are already a member of this project." });
        }

        if (project.members.length >= project.maxMembers) {
            return res
                .status(400)
                .json({ message: "This project team is currently full." });
        }

        const existing = await CollaborationRequest.findOne({
            project: project._id,
            applicant: req.user._id,
            status: "pending",
        });
        if (existing) {
            return res
                .status(409)
                .json({ message: "You already have a pending request for this project." });
        }

        const { roleApplied, message } = req.body;
        if (!roleApplied || !message) {
            return res.status(400).json({
                message: "Desired role and pitch message are required.",
            });
        }

        const request = await CollaborationRequest.create({
            project: project._id,
            applicant: req.user._id,
            roleApplied: roleApplied.trim(),
            message: message.trim(),
        });

        const populated = await request.populate([
            { path: "project", select: "title status owner" },
            { path: "applicant", select: "fullName role skills" },
        ]);

        res.status(201).json(populated);
    } catch (err) {
        next(err);
    }
}

export async function getRequests(req, res, next) {
    try {
        const ownedProjects = await Project.find({ owner: req.user._id }).select(
            "_id"
        );
        const ownedIds = ownedProjects.map((p) => p._id);

        const requests = await CollaborationRequest.find({
            $or: [{ applicant: req.user._id }, { project: { $in: ownedIds } }],
        })
            .populate("project", "title status owner members maxMembers")
            .populate("applicant", "fullName role skills available")
            .sort({ createdAt: -1 });

        res.json(requests);
    } catch (err) {
        next(err);
    }
}

export async function respondToRequest(req, res, next) {
    try {
        const { status } = req.body;
        if (!["accepted", "rejected"].includes(status)) {
            return res
                .status(400)
                .json({ message: "Status must be 'accepted' or 'rejected'." });
        }

        const request = await CollaborationRequest.findById(
            req.params.requestId
        ).populate("project");

        if (!request) {
            return res.status(404).json({ message: "Request not found." });
        }

        const project = await Project.findById(request.project._id);
        if (!project) {
            return res.status(404).json({ message: "Associated project not found." });
        }

        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Only the project owner can respond to requests.",
            });
        }

        request.status = status;
        await request.save();

        if (status === "accepted") {
            const alreadyMember = project.members.some(
                (m) => m.toString() === request.applicant.toString()
            );
            if (!alreadyMember && project.members.length < project.maxMembers) {
                project.members.push(request.applicant);
                await project.save();
            }
        }

        const populatedProject = await Project.findById(project._id)
            .populate("owner", "fullName role bio skills")
            .populate("members", "fullName role skills available");

        const populatedRequest = await request.populate([
            { path: "project", select: "title status owner" },
            { path: "applicant", select: "fullName role skills" },
        ]);

        res.json({
            request: populatedRequest,
            project: populatedProject,
        });
    } catch (err) {
        next(err);
    }
}

export async function withdrawRequest(req, res, next) {
    try {
        const request = await CollaborationRequest.findById(req.params.requestId);
        if (!request) {
            return res.status(404).json({ message: "Request not found." });
        }

        if (request.applicant.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You can only withdraw your own application.",
            });
        }

        if (request.status !== "pending") {
            return res.status(400).json({
                message: "Only pending applications can be withdrawn.",
            });
        }

        await request.deleteOne();
        res.json({ message: "Application withdrawn.", _id: request._id });
    } catch (err) {
        next(err);
    }
}

function isProjectMember(project, userId) {
    const uid = userId.toString();
    return (
        project.owner.toString() === uid ||
        project.members.some((m) => m.toString() === uid)
    );
}

export async function addMilestone(req, res, next) {
    try {
        const { title } = req.body;
        if (!title || !title.trim()) {
            return res
                .status(400)
                .json({ message: "Milestone title is required." });
        }

        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: "Project not found." });
        }

        if (!isProjectMember(project, req.user._id)) {
            return res.status(403).json({
                message: "Only team members can manage project milestones.",
            });
        }

        project.milestones.push({
            title: title.trim(),
            status: "todo",
        });
        await project.save();

        const populated = await project.populate([
            {
                path: "owner",
                select: "fullName role location bio skills githubUrl portfolioUrl available",
            },
            {
                path: "members",
                select: "fullName role location skills available githubUrl",
            },
        ]);
        res.status(201).json(populated);
    } catch (err) {
        next(err);
    }
}

export async function updateMilestone(req, res, next) {
    try {
        const { status, title } = req.body;
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: "Project not found." });
        }

        if (!isProjectMember(project, req.user._id)) {
            return res.status(403).json({
                message: "Only team members can manage project milestones.",
            });
        }

        const milestone = project.milestones.id(req.params.milestoneId);
        if (!milestone) {
            return res.status(404).json({ message: "Milestone not found." });
        }

        if (status !== undefined) {
            if (!["todo", "in-progress", "done"].includes(status)) {
                return res
                    .status(400)
                    .json({ message: "Invalid milestone status." });
            }
            milestone.status = status;
        }
        if (title !== undefined && title.trim()) {
            milestone.title = title.trim();
        }

        await project.save();
        const populated = await project.populate([
            {
                path: "owner",
                select: "fullName role location bio skills githubUrl portfolioUrl available",
            },
            {
                path: "members",
                select: "fullName role location skills available githubUrl",
            },
        ]);
        res.json(populated);
    } catch (err) {
        next(err);
    }
}

export async function deleteMilestone(req, res, next) {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: "Project not found." });
        }

        if (!isProjectMember(project, req.user._id)) {
            return res.status(403).json({
                message: "Only team members can manage project milestones.",
            });
        }

        const milestone = project.milestones.id(req.params.milestoneId);
        if (!milestone) {
            return res.status(404).json({ message: "Milestone not found." });
        }

        milestone.deleteOne();
        await project.save();

        const populated = await project.populate([
            {
                path: "owner",
                select: "fullName role location bio skills githubUrl portfolioUrl available",
            },
            {
                path: "members",
                select: "fullName role location skills available githubUrl",
            },
        ]);
        res.json(populated);
    } catch (err) {
        next(err);
    }
}
