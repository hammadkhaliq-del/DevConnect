import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getJwtSecret } from "../config/env.js";

function generateToken(userId) {
    return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: "7d" });
}

function sanitizeUser(userDoc) {
    const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
    delete obj.password;
    return obj;
}

export async function register(req, res, next) {
    try {
        const { fullName, email, password, role } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "Full name, email, and password are required.",
            });
        }
        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters.",
            });
        }

        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res
                .status(409)
                .json({ message: "An account with this email already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            fullName: fullName.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: role?.trim() || "Software Developer",
        });

        const token = generateToken(user._id);
        res.status(201).json({
            token,
            user: sanitizeUser(user),
        });
    } catch (err) {
        next(err);
    }
}

export async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res
                .status(400)
                .json({ message: "Email and password are required." });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim(),
        }).select("+password");

        if (!user) {
            return res
                .status(401)
                .json({ message: "Invalid email or password." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res
                .status(401)
                .json({ message: "Invalid email or password." });
        }

        const token = generateToken(user._id);
        res.json({
            token,
            user: sanitizeUser(user),
        });
    } catch (err) {
        next(err);
    }
}

export async function getMe(req, res) {
    res.json({ user: req.user });
}
