import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 6,
            select: false,
        },
        role: {
            type: String,
            default: "Software Developer",
            trim: true,
        },
        location: {
            type: String,
            default: "",
            trim: true,
        },
        bio: {
            type: String,
            default: "",
            trim: true,
        },
        skills: {
            type: [String],
            default: [],
        },
        githubUrl: {
            type: String,
            default: "",
            trim: true,
        },
        linkedinUrl: {
            type: String,
            default: "",
            trim: true,
        },
        portfolioUrl: {
            type: String,
            default: "",
            trim: true,
        },
        available: {
            type: Boolean,
            default: true,
        },
        savedProjects: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Project",
            },
        ],
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
