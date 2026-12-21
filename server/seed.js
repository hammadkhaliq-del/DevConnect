import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Project from "./models/Project.js";
import CollaborationRequest from "./models/Request.js";
import Message from "./models/Message.js";

dotenv.config();

async function seed() {
    if (process.env.NODE_ENV === "production") {
        console.error("Refusing to run seed script in production.");
        process.exit(1);
    }

    await connectDB();

    const force = process.argv.includes("--force");
    const existingCount = await User.countDocuments();
    if (existingCount > 0 && !force) {
        console.error(
            `Database already has ${existingCount} user(s). Re-run with "npm run seed -- --force" to wipe and re-seed.`
        );
        process.exit(1);
    }

    await Promise.all([
        Message.deleteMany({}),
        CollaborationRequest.deleteMany({}),
        Project.deleteMany({}),
        User.deleteMany({}),
    ]);

    const hashedPassword = await bcrypt.hash("password123", 10);

    const [hammad, oliya, arsheyam, hussain, danish] = await User.insertMany([
        {
            fullName: "Hammad Khaliq",
            email: "hammad@devconnect.io",
            password: hashedPassword,
            role: "Full-Stack Developer",
            location: "Islamabad, PK",
            bio: "Passionate full-stack engineer focused on React, Node.js, and scalable MongoDB architectures.",
            skills: ["React", "Node.js", "TypeScript", "MongoDB", "Tailwind CSS"],
            githubUrl: "https://github.com/hammadkhaliq-del",
            portfolioUrl: "https://hammadkhaliqs.netlify.app",
            available: true,
        },
        {
            fullName: "Oliya Mazhar",
            email: "oliya.mazhar@devconnect.io",
            password: hashedPassword,
            role: "ML Engineer & Python Dev",
            location: "Lahore, PK",
            bio: "Building practical NLP pipelines, RAG workflows, and FastAPI backends.",
            skills: ["Python", "AI/ML", "PyTorch", "FastAPI", "Docker"],
            githubUrl: "https://github.com/oliyamazhar",
            portfolioUrl: "https://oliya.ai",
            available: true,
        },
        {
            fullName: "Arsheyam Khattak",
            email: "arsheyam.khattak@devconnect.io",
            password: hashedPassword,
            role: "Senior Frontend Engineer",
            location: "Peshawar, PK",
            bio: "Obsessed with design systems, accessible React UIs, and smooth micro-interactions.",
            skills: ["React", "TypeScript", "Tailwind CSS", "Next.js"],
            githubUrl: "https://github.com/arsheyamkhattak",
            portfolioUrl: "https://arsheyam.design",
            available: true,
        },
        {
            fullName: "Hussain Hayat",
            email: "hussain.hayat@devconnect.io",
            password: hashedPassword,
            role: "Backend & Cloud Architect",
            location: "Karachi, PK",
            bio: "Specializing in distributed Node.js services, WebSockets, and Redis caching.",
            skills: ["Node.js", "TypeScript", "MongoDB", "Docker", "AWS"],
            githubUrl: "https://github.com/hussainhayat",
            available: false,
        },
        {
            fullName: "Danish Ali",
            email: "danish.ali@devconnect.io",
            password: hashedPassword,
            role: "Full-Stack AI Developer",
            location: "Rawalpindi, PK",
            bio: "Shipping developer productivity tools that combine React interfaces with local LLMs.",
            skills: ["React", "Python", "AI/ML", "Node.js", "TypeScript"],
            githubUrl: "https://github.com/danishali",
            available: true,
        },
    ]);

    const [proj1, proj2] = await Project.insertMany([
        {
            title: "AI-Powered Resume Analyzer",
            description:
                "Building an intelligent resume analysis platform using NLP that scores ATS compatibility and highlights missing keywords.",
            problemStatement:
                "Job seekers tailor resumes blindly without knowing how automated parsers interpret their experience.",
            skills: ["React", "Python", "AI/ML", "FastAPI"],
            status: "open",
            maxMembers: 5,
            repoUrl: "https://github.com/devconnect-oss/ai-resume-analyzer",
            owner: hammad._id,
            members: [hammad._id, oliya._id],
        },
        {
            title: "Open Source Task Manager",
            description:
                "A keyboard-first collaborative sprint and issue tracker built specifically for indie developers.",
            problemStatement:
                "Existing project management suites feel bloated for small engineering teams.",
            skills: ["Node.js", "React", "TypeScript", "MongoDB"],
            status: "in-progress",
            maxMembers: 5,
            repoUrl: "https://github.com/devconnect-oss/sprintflow",
            owner: hammad._id,
            members: [hammad._id, arsheyam._id, hussain._id],
        },
        {
            title: "Developer Portfolio Builder",
            description:
                "Create and customize dark-mode developer portfolios directly from your GitHub profile.",
            problemStatement:
                "Maintaining static portfolio templates is tedious for active engineers.",
            skills: ["TypeScript", "React", "Tailwind CSS", "Node.js"],
            status: "open",
            maxMembers: 4,
            repoUrl: "https://github.com/devconnect-oss/portfoliokit",
            owner: arsheyam._id,
            members: [arsheyam._id, danish._id],
        },
    ]);

    await CollaborationRequest.insertMany([
        {
            project: proj1._id,
            applicant: danish._id,
            roleApplied: "Frontend / AI Integration",
            message:
                "I'd love to wire up the resume feedback viewer and streaming analysis state.",
            status: "pending",
        },
        {
            project: proj2._id,
            applicant: oliya._id,
            roleApplied: "Analytics & Python Worker",
            message: "Happy to build sprint velocity insights for SprintFlow.",
            status: "pending",
        },
    ]);

    await Message.insertMany([
        {
            sender: oliya._id,
            receiver: hammad._id,
            content:
                "Hey Hammad! I pushed the updated NLP scoring endpoint for the Resume Analyzer.",
            read: false,
        },
        {
            sender: hammad._id,
            receiver: arsheyam._id,
            content:
                "Love the new sidebar spacing on SprintFlow. Ready to merge?",
            read: true,
        },
    ]);

    console.log("Seed complete! Sample login: hammad@devconnect.io / password123");
    process.exit(0);
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
