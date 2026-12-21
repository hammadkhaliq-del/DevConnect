import mongoose from "mongoose";

const collaborationRequestSchema = new mongoose.Schema(
    {
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },
        applicant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        roleApplied: {
            type: String,
            required: [true, "Role applied is required"],
            trim: true,
        },
        message: {
            type: String,
            required: [true, "Pitch message is required"],
            trim: true,
        },
        status: {
            type: String,
            enum: ["pending", "accepted", "rejected"],
            default: "pending",
        },
    },
    { timestamps: true }
);

collaborationRequestSchema.index(
    { project: 1, applicant: 1, status: 1 }
);

const CollaborationRequest = mongoose.model(
    "CollaborationRequest",
    collaborationRequestSchema
);
export default CollaborationRequest;
