import Message from "../models/Message.js";
import User from "../models/User.js";
import Project from "../models/Project.js";
import {
    getPromptsForPartner,
    resolvePromptAndReply,
} from "../data/quickPrompts.js";

async function loadPartnerProjects(partnerId) {
    return Project.find({
        $or: [{ owner: partnerId }, { members: partnerId }],
    })
        .select("title description status skills repoUrl maxMembers members")
        .sort({ createdAt: -1 })
        .lean();
}

export async function getConversations(req, res, next) {
    try {
        const myId = req.user._id.toString();

        const messages = await Message.find({
            $or: [{ sender: myId }, { receiver: myId }],
        })
            .populate("sender", "fullName role available")
            .populate("receiver", "fullName role available")
            .sort({ createdAt: -1 });

        const map = new Map();

        for (const msg of messages) {
            const isSender = msg.sender._id.toString() === myId;
            const partner = isSender ? msg.receiver : msg.sender;
            const partnerId = partner._id.toString();

            if (!map.has(partnerId)) {
                map.set(partnerId, {
                    partnerId,
                    partner,
                    lastMessage: msg,
                    unreadCount: 0,
                });
            }

            if (!isSender && !msg.read) {
                map.get(partnerId).unreadCount += 1;
            }
        }

        res.json(Array.from(map.values()));
    } catch (err) {
        next(err);
    }
}

export async function getPrompts(req, res, next) {
    try {
        const partnerId = req.params.userId;
        const partner = await User.findById(partnerId)
            .select("-password")
            .lean();

        if (!partner) {
            return res.status(404).json({ message: "Developer not found." });
        }

        const partnerProjects = await loadPartnerProjects(partner._id);
        const { shared, unique } = getPromptsForPartner(
            partner,
            partnerProjects
        );

        res.json({
            partnerId: partner._id,
            shared,
            unique,
            totalCount: shared.length + unique.length,
        });
    } catch (err) {
        next(err);
    }
}

export async function getThread(req, res, next) {
    try {
        const myId = req.user._id;
        const partnerId = req.params.userId;

        await Message.updateMany(
            { sender: partnerId, receiver: myId, read: false },
            { $set: { read: true } }
        );

        const thread = await Message.find({
            $or: [
                { sender: myId, receiver: partnerId },
                { sender: partnerId, receiver: myId },
            ],
        }).sort({ createdAt: 1 });

        res.json(thread);
    } catch (err) {
        next(err);
    }
}

export async function sendMessage(req, res, next) {
    try {
        const { promptId, content } = req.body;
        const receiverId = req.params.userId;

        const receiver = await User.findById(receiverId)
            .select("-password")
            .lean();
        if (!receiver) {
            return res.status(404).json({ message: "Recipient not found." });
        }

        const io = req.app.get("io");

        // Preferred flow: tap a predefined prompt -> persist message + pre-designated reply
        if (promptId) {
            const partnerProjects = await loadPartnerProjects(receiver._id);
            const resolved = resolvePromptAndReply(
                promptId,
                receiver,
                req.user,
                partnerProjects
            );

            if (!resolved) {
                return res
                    .status(400)
                    .json({ message: "Unknown prompt selected." });
            }

            const now = Date.now();
            const sent = await Message.create({
                sender: req.user._id,
                receiver: receiver._id,
                content: resolved.text,
                read: true,
                createdAt: new Date(now),
            });

            const reply = await Message.create({
                sender: receiver._id,
                receiver: req.user._id,
                content: resolved.replyText,
                read: true,
                createdAt: new Date(now + 400),
            });

            if (io) {
                io.to(receiver._id.toString()).emit("new_message", sent);
                io.to(req.user._id.toString()).emit("new_message", sent);
                setTimeout(() => {
                    io.to(req.user._id.toString()).emit("new_message", reply);
                    io.to(receiver._id.toString()).emit("new_message", reply);
                }, 650);
            }

            return res.status(201).json({
                promptId: resolved.promptId,
                sent,
                reply,
            });
        }

        // Legacy fallback if plain content is posted directly
        if (!content || !content.trim()) {
            return res
                .status(400)
                .json({ message: "Please select a message prompt to send." });
        }

        const message = await Message.create({
            sender: req.user._id,
            receiver: receiverId,
            content: content.trim(),
            read: false,
        });

        if (io) {
            io.to(receiverId.toString()).emit("new_message", message);
            io.to(req.user._id.toString()).emit("new_message", message);
        }

        res.status(201).json(message);
    } catch (err) {
        next(err);
    }
}

export async function clearThread(req, res, next) {
    try {
        const myId = req.user._id;
        const partnerId = req.params.userId;

        const result = await Message.deleteMany({
            $or: [
                { sender: myId, receiver: partnerId },
                { sender: partnerId, receiver: myId },
            ],
        });

        res.json({
            message: "Conversation cleared.",
            deletedCount: result.deletedCount,
        });
    } catch (err) {
        next(err);
    }
}
