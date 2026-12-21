function firstName(user) {
    return (user?.fullName || "there").trim().split(/\s+/)[0];
}

function topSkills(user, count = 2) {
    const skills = Array.isArray(user?.skills) ? user.skills.filter(Boolean) : [];
    if (skills.length === 0) return "full-stack web development";
    if (skills.length === 1) return skills[0];
    return skills.slice(0, count).join(" and ");
}

function primaryProjectTitle(projects = []) {
    return projects[0]?.title || "my current project";
}

/**
 * Exactly 25 shared quick-reply prompts available in every conversation.
 * Categories: Greetings (5), Projects (5), Tech Stack (5), Collaboration (5), Scheduling (5)
 */
const SHARED_PROMPTS = [
    // --- Greetings (5) ---
    {
        id: "shared-greet-hi",
        category: "Greetings",
        text: "Hi! Great connecting with you on DevConnect.",
        reply: ({ partner, sender }) =>
            `Hey ${firstName(sender)}! Great to connect with you too. I'm ${firstName(partner)} — let me know what you're building right now!`,
    },
    {
        id: "shared-greet-hello",
        category: "Greetings",
        text: "Hello! How's your week going so far?",
        reply: ({ partner, sender }) =>
            `Hello ${firstName(sender)}! Pretty productive week on my end, mostly focused on ${topSkills(partner, 1)}. How are things going for you?`,
    },
    {
        id: "shared-greet-hey",
        category: "Greetings",
        text: "Hey there, saw your profile and wanted to say hi!",
        reply: ({ sender }) =>
            `Hey ${firstName(sender)}, appreciate you reaching out! Always glad to meet other builders here.`,
    },
    {
        id: "shared-greet-morning",
        category: "Greetings",
        text: "Hope you're having a great day! What are you shipping this week?",
        reply: ({ projects }) =>
            projects.length > 0
                ? `Thanks! This week I'm pushing updates on ${primaryProjectTitle(projects)} and cleaning up a few open issues.`
                : "Thanks! Right now I'm prototyping a few ideas and scouting for a solid team project to join.",
    },
    {
        id: "shared-greet-intro",
        category: "Greetings",
        text: "Nice to meet you! Could you tell me a bit about your background?",
        reply: ({ partner }) =>
            `Nice to meet you too! I work mainly as a ${partner?.role || "Software Developer"} focusing on ${topSkills(partner, 3)}.${
                partner?.location ? ` Currently based in ${partner.location}.` : ""
            }`,
    },

    // --- Projects (5) ---
    {
        id: "shared-proj-working-on",
        category: "Projects",
        text: "What's the main project you're focused on right now?",
        reply: ({ projects, partner }) =>
            projects.length > 0
                ? `Mainly "${primaryProjectTitle(projects)}" — ${projects[0].description || `it uses ${topSkills(partner, 2)}.`}`
                : `I'm currently wrapping up some personal experiments with ${topSkills(partner, 2)} and open to joining a new build.`,
    },
    {
        id: "shared-proj-open-roles",
        category: "Projects",
        text: "Are you looking for collaborators or open roles on your projects?",
        reply: ({ partner, projects }) => {
            const openProj = projects.find((p) => p.status === "open");
            if (openProj) {
                return `Yes! "${openProj.title}" is currently open and we still have ${Math.max(
                    1,
                    (openProj.maxMembers || 5) - (openProj.members?.length || 1)
                )} spot(s) left. Feel free to apply from the project page.`;
            }
            return partner?.available
                ? "I'm definitely open to collaborating — either joining a fresh team or teaming up on a new repo."
                : "My current roster is pretty packed right now, but I'd be happy to stay connected for future sprints.";
        },
    },
    {
        id: "shared-proj-repo",
        category: "Projects",
        text: "Do you have a public GitHub repo I can check out?",
        reply: ({ partner, projects }) => {
            const withRepo = projects.find((p) => p.repoUrl);
            if (withRepo) {
                return `Sure! You can take a look at "${withRepo.title}" here: ${withRepo.repoUrl}`;
            }
            if (partner?.githubUrl) {
                return `Yep! Most of my code lives at ${partner.githubUrl}. Take a look and tell me what you think.`;
            }
            return "I haven't linked a public repo on this profile yet, though I can walk you through the architecture anytime.";
        },
    },
    {
        id: "shared-proj-mvp",
        category: "Projects",
        text: "What's the biggest challenge on your project right now?",
        reply: ({ projects }) =>
            projects.length > 0
                ? `On "${primaryProjectTitle(projects)}", balancing clean architecture with shipping fast is the main tradeoff — especially finalizing the API contract and polish.`
                : "Mainly narrowing down the MVP scope so we can ship something useful within two weeks instead of over-engineering.",
    },
    {
        id: "shared-proj-timeline",
        category: "Projects",
        text: "What kind of timeline are you aiming for to launch v1?",
        reply: () =>
            "I like aiming for a working v1 in 3–4 weeks with weekly milestones, then iterating based on real user feedback.",
    },

    // --- Tech Stack (5) ---
    {
        id: "shared-tech-stack",
        category: "Tech Stack",
        text: "What tech stack are you most comfortable shipping with?",
        reply: ({ partner }) =>
            `My comfort zone is ${topSkills(partner, 4)}. I'm always happy to pick up adjacent tooling if the project calls for it.`,
    },
    {
        id: "shared-tech-frontend",
        category: "Tech Stack",
        text: "Do you prefer working more on frontend UI or backend APIs?",
        reply: ({ partner }) => {
            const role = (partner?.role || "").toLowerCase();
            if (role.includes("frontend") || role.includes("ui")) {
                return "Definitely frontend UI and design systems — making interfaces feel fast and crisp is where I add the most value.";
            }
            if (role.includes("backend") || role.includes("cloud") || role.includes("devops")) {
                return "Mostly backend APIs, data modeling, and infrastructure, though I can jump into React components when needed.";
            }
            return "I enjoy full-stack work — designing the schema and API first, then wiring up a responsive React UI end to end.";
        },
    },
    {
        id: "shared-tech-db",
        category: "Tech Stack",
        text: "What's your go-to database and hosting setup for side projects?",
        reply: () =>
            "Usually MongoDB Atlas or PostgreSQL for persistence, Render/Railway for the Node API, and Vercel or Netlify for the Vite frontend.",
    },
    {
        id: "shared-tech-testing",
        category: "Tech Stack",
        text: "How do you usually handle code reviews and PRs on a small team?",
        reply: () =>
            "Small, focused feature branches and quick async PR reviews. Keeping PRs under ~300 lines makes feedback way faster for everyone.",
    },
    {
        id: "shared-tech-learning",
        category: "Tech Stack",
        text: "Any new framework or tool you're excited to try next?",
        reply: ({ partner }) =>
            `Lately I've been exploring tighter integrations around ${topSkills(partner, 1)} plus lighter edge runtimes and better local dev workflows.`,
    },

    // --- Collaboration (5) ---
    {
        id: "shared-collab-join",
        category: "Collaboration",
        text: "Would you be interested in teaming up on a project together?",
        reply: ({ partner }) =>
            partner?.available
                ? "Absolutely! I'm marked as available right now — send over the project details or apply on the project card and let's make it happen."
                : "I'm a bit swamped this sprint, so I can't commit full hours yet, though I'd love to stay on your radar for the next one.",
    },
    {
        id: "shared-collab-availability",
        category: "Collaboration",
        text: "How many hours per week can you usually contribute?",
        reply: ({ partner }) =>
            partner?.available
                ? "Usually around 8–12 focused hours a week across evenings and weekends, depending on sprint milestones."
                : "Only about 2–3 hours a week right now for advisory feedback or quick code reviews.",
    },
    {
        id: "shared-collab-strength",
        category: "Collaboration",
        text: "What role do you usually take when joining a new dev team?",
        reply: ({ partner }) =>
            `Typically I step in as ${partner?.role || "a core contributor"} — owning a vertical slice from planning through PR merge.`,
    },
    {
        id: "shared-collab-feedback",
        category: "Collaboration",
        text: "Would you be open to giving quick feedback on my project idea?",
        reply: () =>
            "Of course! Share the problem statement, target users, and stack — I'll happily give honest feedback on scope and architecture.",
    },
    {
        id: "shared-collab-oss",
        category: "Collaboration",
        text: "Are you into open-source builds or portfolio/SaaS projects?",
        reply: () =>
            "Both! Open-source developer tools are great for community traction, and focused SaaS MVPs are awesome for end-to-end product polish.",
    },

    // --- Scheduling (5) ---
    {
        id: "shared-sched-sync",
        category: "Scheduling",
        text: "What's the best way for us to stay in sync while building?",
        reply: () =>
            "Async updates here in DevConnect plus GitHub Issues/PRs for tracking tasks. One short weekly check-in keeps momentum high.",
    },
    {
        id: "shared-sched-call",
        category: "Scheduling",
        text: "Up for a quick 15-minute kickoff chat sometime this week?",
        reply: ({ partner }) =>
            partner?.available
                ? "Sure, a 15-minute kickoff works great! Drop a couple of time slots that fit your timezone and we'll align on goals."
                : "Async works better for me this week, so let's nail down the scope in writing first and hop on a quick call next week.",
    },
    {
        id: "shared-sched-timezone",
        category: "Scheduling",
        text: "Which timezone are you based in for pairing or reviews?",
        reply: ({ partner }) =>
            partner?.location
                ? `I'm based in ${partner.location}. I'm comfortable with async handoffs across timezones as long as PR notes are clear.`
                : "I work mostly asynchronously so timezone differences rarely slow things down — clear PR descriptions do the heavy lifting.",
    },
    {
        id: "shared-sched-weekend",
        category: "Scheduling",
        text: "Do you ever join weekend hackathons or build sprints?",
        reply: () =>
            "Yes! A focused 48-hour sprint is one of the best ways to test team chemistry before committing to a longer-term project.",
    },
    {
        id: "shared-sched-wrap",
        category: "Scheduling",
        text: "Thanks for chatting! Looking forward to building together.",
        reply: ({ sender }) =>
            `Likewise, ${firstName(sender)}! Reach out anytime via these prompts when you're ready to kick off the next step.`,
    },
];

/**
 * Curated 5 unique messages per seeded developer (matched by email).
 */
const UNIQUE_BY_EMAIL = {
    "oliya.mazhar@devconnect.io": [
        {
            id: "uniq-oliya-1",
            category: "For Oliya",
            text: "How are you designing the NLP scoring pipeline for resume analysis?",
            reply: () =>
                "We parse resume sections into structured JSON, score keyword coverage against the job description with embeddings, and return actionable gap suggestions.",
        },
        {
            id: "uniq-oliya-2",
            category: "For Oliya",
            text: "Do you prefer FastAPI or Flask when serving PyTorch models?",
            reply: () =>
                "FastAPI every time — async endpoints, Pydantic validation, and auto-generated OpenAPI docs make wiring it to a React frontend effortless.",
        },
        {
            id: "uniq-oliya-3",
            category: "For Oliya",
            text: "What's your approach to cutting latency in RAG workflows?",
            reply: () =>
                "Aggressive chunk hygiene, caching repeat embeddings, and streaming tokens back immediately so the UI feels instant even on heavier queries.",
        },
        {
            id: "uniq-oliya-4",
            category: "For Oliya",
            text: "Need a frontend partner to visualize model evaluation metrics?",
            reply: () =>
                "100% yes! Clean charts for precision/recall and side-by-side diff highlighting make AI tools dramatically easier for users to trust.",
        },
        {
            id: "uniq-oliya-5",
            category: "For Oliya",
            text: "Are you containerizing your ML services with Docker right away?",
            reply: () =>
                "Right from day one — pinning Python and CUDA/CPU dependencies early avoids the classic 'works on my laptop' headaches later.",
        },
    ],
    "arsheyam.khattak@devconnect.io": [
        {
            id: "uniq-arsheyam-1",
            category: "For Arsheyam",
            text: "What's your secret to keeping dark-mode UIs sharp and readable?",
            reply: () =>
                "Avoid pure flat black and neon overload — layer subtle obsidian surfaces with 1px translucent borders, crisp typography, and restrained accent color.",
        },
        {
            id: "uniq-arsheyam-2",
            category: "For Arsheyam",
            text: "How are you auto-importing GitHub stats into Portfolio Builder?",
            reply: () =>
                "We fetch pinned repos, language breakdown, and README highlights through the GitHub API, normalize them into themes, and cache responses to stay under rate limits.",
        },
        {
            id: "uniq-arsheyam-3",
            category: "For Arsheyam",
            text: "Do you start your design system in Figma or straight in Tailwind?",
            reply: () =>
                "I sketch quick layout hierarchy in Figma, then move into Tailwind tokens and reusable React primitives as fast as possible so we test with real data.",
        },
        {
            id: "uniq-arsheyam-4",
            category: "For Arsheyam",
            text: "What accessibility checks do you never skip before merging UI?",
            reply: () =>
                "Keyboard navigation, focus-visible rings, Escape-to-close on modals, proper contrast ratios, and `aria-label` attributes on icon-only buttons.",
        },
        {
            id: "uniq-arsheyam-5",
            category: "For Arsheyam",
            text: "Got tips for making React card grids feel fast during filtering?",
            reply: () =>
                "Debounce text search, memoize derived lists, use skeleton frames only on initial fetch, and keep hover transitions strictly on border/background/transform.",
        },
    ],
    "hussain.hayat@devconnect.io": [
        {
            id: "uniq-hussain-1",
            category: "For Hussain",
            text: "How do you keep Socket.io connections reliable across deploys?",
            reply: () =>
                "Use JWT auth on the handshake, idempotent message IDs for client deduplication, and Redis adapter scaling once you move beyond a single Node instance.",
        },
        {
            id: "uniq-hussain-2",
            category: "For Hussain",
            text: "What's the biggest MongoDB schema mistake you see beginners make?",
            reply: () =>
                "Missing indexes on foreign-key lookup fields and unbounded embedded arrays. Keep hot lists bounded or move them into dedicated collections early.",
        },
        {
            id: "uniq-hussain-3",
            category: "For Hussain",
            text: "Where do you reach for Redis first in a growing Express API?",
            reply: () =>
                "Read-heavy aggregate endpoints (like dashboards/stats), rate limiting on auth routes, and pub/sub for syncing live events across workers.",
        },
        {
            id: "uniq-hussain-4",
            category: "For Hussain",
            text: "Any quick advice on structuring controllers and error middleware?",
            reply: () =>
                "Keep route handlers thin, validate payloads explicitly at the boundary, and funnel every async error into one centralized Express error handler.",
        },
        {
            id: "uniq-hussain-5",
            category: "For Hussain",
            text: "When you have bandwidth next, could you review our backend architecture?",
            reply: () =>
                "Happy to! Send over the schema diagram and API endpoints list — I can usually turn around async review notes within a couple of days.",
        },
    ],
    "danish.ali@devconnect.io": [
        {
            id: "uniq-danish-1",
            category: "For Danish",
            text: "How well do local LLMs hold up for dev productivity tools right now?",
            reply: () =>
                "Surprisingly well for summarization, semantic search, and structured extraction — zero API costs and full privacy for proprietary codebases.",
        },
        {
            id: "uniq-danish-2",
            category: "For Danish",
            text: "What's the trickiest part of pairing React UIs with streaming AI?",
            reply: () =>
                "Smoothly rendering partial markdown without layout jitter and handling cancel/retry states cleanly when a user changes their prompt mid-stream.",
        },
        {
            id: "uniq-danish-3",
            category: "For Danish",
            text: "Would you want to pair on an AI + full-stack MVP this month?",
            reply: () =>
                "Definitely! Pairing a focused Python/AI endpoint with a sharp React workflow is my favorite kind of build.",
        },
        {
            id: "uniq-danish-4",
            category: "For Danish",
            text: "Which vector store do you recommend for lightweight prototypes?",
            reply: () =>
                "Start simple — pgvector if you're already on Postgres or a lightweight embedded store locally, then optimize only once retrieval size demands it.",
        },
        {
            id: "uniq-danish-5",
            category: "For Danish",
            text: "How do you validate whether an AI feature is actually useful?",
            reply: () =>
                "Test it on 10 real user workflows without prompting hacks. If it saves real minutes and shows transparent sources, it's worth shipping.",
        },
    ],
    "hammad@devconnect.io": [
        {
            id: "uniq-hammad-1",
            category: "For Hammad",
            text: "What inspired you to build DevConnect and these open-source projects?",
            reply: () =>
                "I wanted one focused workspace where developers could actually match by stack, review structured pitches, and ship together instead of losing ideas in chat threads.",
        },
        {
            id: "uniq-hammad-2",
            category: "For Hammad",
            text: "Which feature is highest priority next on the AI Resume Analyzer?",
            reply: () =>
                "Finalizing the ATS keyword gap breakdown UI and wiring live scoring responses cleanly from the backend endpoint.",
        },
        {
            id: "uniq-hammad-3",
            category: "For Hammad",
            text: "How do you divide frontend vs. backend tasks on SprintFlow?",
            reply: () =>
                "I lock down the Mongoose schema and REST contract first so frontend and backend contributors can build in parallel without blocking each other.",
        },
        {
            id: "uniq-hammad-4",
            category: "For Hammad",
            text: "Are you looking for contributors comfortable with React and MongoDB?",
            reply: () =>
                "Yes! Always happy to bring on builders who care about clean code, responsive UIs, and shipping consistently.",
        },
        {
            id: "uniq-hammad-5",
            category: "For Hammad",
            text: "How should I pitch myself when applying to one of your projects?",
            reply: () =>
                "Just mention the role you want, one or two relevant builds or skills, and roughly how many hours a week you can jump in.",
        },
    ],
};

/**
 * Fallback generator so ANY user stored in MongoDB (including newly registered
 * accounts) always gets exactly 5 unique, personalized prompts grounded in their
 * real profile fields and MongoDB projects.
 */
function buildDynamicUniquePrompts(partner, projects = []) {
    const name = firstName(partner);
    const idSeed = (partner?._id || "user").toString();
    const role = partner?.role || "Software Developer";
    const skillOne = partner?.skills?.[0] || "full-stack development";
    const skillTwo = partner?.skills?.[1] || "system design";
    const project = projects[0];
    const cat = `For ${name}`;

    return [
        {
            id: `uniq-${idSeed}-1`,
            category: cat,
            text: `What got you into working as a ${role}?`,
            reply: () =>
                `I love turning rough ideas into reliable software — working as a ${role} lets me spend most of my time deep in ${skillOne} and solving practical user problems.`,
        },
        {
            id: `uniq-${idSeed}-2`,
            category: cat,
            text: `What's your best tip for getting productive with ${skillOne}?`,
            reply: () =>
                `Build one small real project end-to-end with ${skillOne} instead of bingeing tutorials — shipping and debugging real state teaches twice as fast.`,
        },
        {
            id: `uniq-${idSeed}-3`,
            category: cat,
            text: project
                ? `How's "${project.title}" progressing right now?`
                : `Are you planning to post a new project with ${skillOne} soon?`,
            reply: () =>
                project
                    ? `Making steady progress on "${project.title}"! Right now it's marked "${project.status}" with ${project.members?.length || 1}/${project.maxMembers || 5} team members on board.`
                    : `I'm outlining a fresh build around ${skillOne} and ${skillTwo} — keep an eye on the Projects feed for the launch post.`,
        },
        {
            id: `uniq-${idSeed}-4`,
            category: cat,
            text: `How do you usually pair ${skillOne} with ${skillTwo} in production?`,
            reply: () =>
                `I keep interfaces decoupled and well-typed so ${skillOne} and ${skillTwo} stay easy to test, swap, and scale independently.`,
        },
        {
            id: `uniq-${idSeed}-5`,
            category: cat,
            text: partner?.location
                ? `How's the developer community around ${partner.location}?`
                : `What kind of team environment helps you do your best work?`,
            reply: () =>
                partner?.location
                    ? `There's a growing scene of builders in ${partner.location}, though I love collaborating globally right here on DevConnect too.`
                    : "Small, high-trust teams with clear goals, direct feedback, and a strong bias toward shipping working iterations.",
        },
    ];
}

export function getPromptsForPartner(partner, projects = []) {
    const emailKey = (partner?.email || "").toLowerCase();
    const uniqueDefs =
        UNIQUE_BY_EMAIL[emailKey] || buildDynamicUniquePrompts(partner, projects);

    const shared = SHARED_PROMPTS.map(({ id, category, text }) => ({
        id,
        category,
        text,
        scope: "shared",
    }));

    const unique = uniqueDefs.map(({ id, category, text }) => ({
        id,
        category,
        text,
        scope: "unique",
    }));

    return { shared, unique };
}

export function resolvePromptAndReply(promptId, partner, sender, projects = []) {
    const emailKey = (partner?.email || "").toLowerCase();
    const uniqueDefs =
        UNIQUE_BY_EMAIL[emailKey] || buildDynamicUniquePrompts(partner, projects);

    const found =
        SHARED_PROMPTS.find((item) => item.id === promptId) ||
        uniqueDefs.find((item) => item.id === promptId);

    if (!found) return null;

    const replyText = found.reply({ partner, sender, projects });

    return {
        promptId: found.id,
        category: found.category,
        text: found.text,
        replyText,
    };
}

export { SHARED_PROMPTS, UNIQUE_BY_EMAIL };
