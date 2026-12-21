import User from "../models/User.js";
import Project from "../models/Project.js";

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getUsers(req, res, next) {
    try {
        const { search, skill, available } = req.query;
        const filter = {};

        if (available === "true") {
            filter.available = true;
        } else if (available === "false") {
            filter.available = false;
        }

        if (skill && skill !== "All") {
            filter.skills = { $regex: new RegExp(`^${escapeRegex(skill)}$`, "i") };
        }

        if (search && search.trim()) {
            const regex = new RegExp(escapeRegex(search.trim()), "i");
            filter.$or = [
                { fullName: regex },
                { role: regex },
                { skills: regex },
            ];
        }

        const users = await User.find(filter)
            .select("-password -email -savedProjects")
            .sort({ createdAt: -1 })
            .lean();

        const projectCounts = await Project.aggregate([
            { $unwind: "$members" },
            { $group: { _id: "$members", count: { $sum: 1 } } },
        ]);
        const countMap = new Map(
            projectCounts.map((entry) => [entry._id.toString(), entry.count])
        );

        const enriched = users.map((u) => ({
            ...u,
            projectsCount: countMap.get(u._id.toString()) || 0,
        }));

        res.json(enriched);
    } catch (err) {
        next(err);
    }
}

export async function getUserById(req, res, next) {
    try {
        const user = await User.findById(req.params.id).select(
            "-password -email -savedProjects"
        );
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }
        res.json(user);
    } catch (err) {
        next(err);
    }
}

export async function updateProfile(req, res, next) {
    try {
        const allowedFields = [
            "fullName",
            "role",
            "location",
            "bio",
            "skills",
            "githubUrl",
            "linkedinUrl",
            "portfolioUrl",
            "available",
        ];

        const updates = {};
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (typeof updates.skills === "string") {
            updates.skills = updates.skills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        res.json(user);
    } catch (err) {
        next(err);
    }
}

export async function toggleSavedProject(req, res, next) {
    try {
        const { projectId } = req.params;
        const projectExists = await Project.exists({ _id: projectId });
        if (!projectExists) {
            return res.status(404).json({ message: "Project not found." });
        }

        const user = await User.findById(req.user._id).select("savedProjects");
        const alreadySaved = (user.savedProjects || []).some(
            (id) => id.toString() === projectId
        );

        if (alreadySaved) {
            user.savedProjects = user.savedProjects.filter(
                (id) => id.toString() !== projectId
            );
        } else {
            user.savedProjects.push(projectId);
        }

        await user.save();

        res.json({
            projectId,
            saved: !alreadySaved,
            savedProjects: user.savedProjects,
        });
    } catch (err) {
        next(err);
    }
}
