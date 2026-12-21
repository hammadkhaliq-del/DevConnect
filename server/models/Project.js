import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Project title is required"],
            trim: true,
        },
        description: {
            type: String,
            required: [true, "Project description is required"],
            trim: true,
        },
        problemStatement: {
            type: String,
            default: "",
            trim: true,
        },
        skills: {
            type: [String],
            default: [],
        },
        status: {
            type: String,
            enum: ["open", "in-progress", "completed"],
            default: "open",
        },
        maxMembers: {
            type: Number,
            default: 5,
            min: 2,
            max: 50,
        },
        repoUrl: {
            type: String,
            default: "",
            trim: true,
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        members: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],
        milestones: [
            {
                title: {
                    type: String,
                    required: true,
                    trim: true,
                },
                status: {
                    type: String,
                    enum: ["todo", "in-progress", "done"],
                    default: "todo",
                },
                createdAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
    },
    { timestamps: true }
);

const Project = mongoose.model("Project", projectSchema);
export default Project;
