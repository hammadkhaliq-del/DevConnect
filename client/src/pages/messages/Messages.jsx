import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    ArrowLeft,
    ArrowUpRight,
    Check,
    ChevronDown,
    ChevronUp,
    MessageSquare,
    Sparkles,
    Send,
    AlertTriangle,
    Trash2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import SearchBar from "../../components/common/SearchBar";
import EmptyState from "../../components/common/EmptyState";
import { MessagesSkeleton, Skeleton } from "../../components/common/Skeleton";
import ConfirmModal from "../../components/ui/ConfirmModal";
import { messagesAPI, getApiErrorMessage } from "../../services/api";
import {
    formatRelativeTime,
    getAvatarTone,
    getInitials,
} from "../../utils/helpers";

const SHARED_CATEGORIES = [
    "Greetings",
    "Projects",
    "Tech Stack",
    "Collaboration",
    "Scheduling",
];

function Messages() {
    const [searchParams, setSearchParams] = useSearchParams();
    const {
        user,
        developers,
        messages,
        dataLoading,
        socketConnected,
        onlineUserIds,
        typingUserIds,
        emitTypingStart,
        emitTypingStop,
        sendMessage,
        sendPrompt,
        clearConversation,
        markConversationRead,
    } = useAuth();
    const { showToast } = useToast();

    const myId = user?._id;
    const requestedUserId = searchParams.get("user");

    const [searchQuery, setSearchQuery] = useState("");
    const [promptSearch, setPromptSearch] = useState("");
    const [draft, setDraft] = useState("");
    const [sendingText, setSendingText] = useState(false);
    const [clearingChat, setClearingChat] = useState(false);
    const [confirmClearOpen, setConfirmClearOpen] = useState(false);
    const [selectedPartnerId, setSelectedPartnerId] = useState(
        requestedUserId || ""
    );
    const [mobileShowThread, setMobileShowThread] = useState(
        Boolean(requestedUserId)
    );
    const [activeCategory, setActiveCategory] = useState("unique");
    const [promptsOpen, setPromptsOpen] = useState(false);

    // Prompts fetched from GET /api/messages/prompts/:userId
    const [promptsState, setPromptsState] = useState({
        partnerId: "",
        shared: [],
        unique: [],
        error: "",
    });
    const [sendingPromptId, setSendingPromptId] = useState("");
    const [replyingPartnerId, setReplyingPartnerId] = useState("");

    const bottomRef = useRef(null);
    const replyTimerRef = useRef(null);
    const typingTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
            if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        };
    }, []);

    const conversations = useMemo(() => {
        const others = developers.filter((dev) => dev._id !== myId);

        const list = others.map((dev) => {
            const thread = messages.filter(
                (m) =>
                    (m.senderId === myId && m.receiverId === dev._id) ||
                    (m.senderId === dev._id && m.receiverId === myId)
            );
            const sorted = [...thread].sort(
                (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
            );
            const lastMessage = sorted[sorted.length - 1] || null;
            const unread = thread.filter(
                (m) => m.senderId === dev._id && m.receiverId === myId && !m.read
            ).length;

            return {
                partner: dev,
                lastMessage,
                unread,
                lastActivity: lastMessage
                    ? new Date(lastMessage.createdAt).getTime()
                    : 0,
            };
        });

        list.sort((a, b) => b.lastActivity - a.lastActivity);

        const q = searchQuery.trim().toLowerCase();
        if (!q) return list;
        return list.filter(
            (c) =>
                c.partner.fullName.toLowerCase().includes(q) ||
                c.partner.role?.toLowerCase().includes(q) ||
                c.lastMessage?.content?.toLowerCase().includes(q)
        );
    }, [developers, messages, myId, searchQuery]);

    const activePartnerId =
        (requestedUserId && requestedUserId !== myId ? requestedUserId : "") ||
        selectedPartnerId ||
        conversations[0]?.partner._id ||
        "";

    const activePartner = useMemo(
        () => developers.find((d) => d._id === activePartnerId) || null,
        [developers, activePartnerId]
    );

    useEffect(() => {
        if (activePartnerId) {
            markConversationRead(activePartnerId);
        }
    }, [activePartnerId, markConversationRead]);

    // Fetch 25 shared + 5 unique prompts for the selected developer
    useEffect(() => {
        if (!activePartnerId) return;
        let active = true;

        messagesAPI
            .getPrompts(activePartnerId)
            .then((res) => {
                if (!active) return;
                setPromptsState({
                    partnerId: activePartnerId,
                    shared: Array.isArray(res.data?.shared)
                        ? res.data.shared
                        : [],
                    unique: Array.isArray(res.data?.unique)
                        ? res.data.unique
                        : [],
                    error: "",
                });
            })
            .catch((err) => {
                if (!active) return;
                setPromptsState({
                    partnerId: activePartnerId,
                    shared: [],
                    unique: [],
                    error: getApiErrorMessage(
                        err,
                        "Could not load message prompts."
                    ),
                });
            });

        return () => {
            active = false;
        };
    }, [activePartnerId]);

    const promptsLoading =
        Boolean(activePartnerId) && promptsState.partnerId !== activePartnerId;
    const sharedPrompts = useMemo(
        () => (promptsLoading ? [] : promptsState.shared),
        [promptsLoading, promptsState.shared]
    );
    const uniquePrompts = useMemo(
        () => (promptsLoading ? [] : promptsState.unique),
        [promptsLoading, promptsState.unique]
    );
    const promptsError = promptsLoading ? "" : promptsState.error;

    const activeThread = useMemo(() => {
        if (!activePartner) return [];
        return messages
            .filter(
                (m) =>
                    (m.senderId === myId && m.receiverId === activePartner._id) ||
                    (m.senderId === activePartner._id && m.receiverId === myId)
            )
            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }, [messages, myId, activePartner]);

    const sentTextsSet = useMemo(() => {
        const set = new Set();
        for (const msg of activeThread) {
            if (msg.senderId === myId) {
                set.add(msg.content);
            }
        }
        return set;
    }, [activeThread, myId]);

    const isPartnerReplying = Boolean(
        activePartnerId &&
            (replyingPartnerId === activePartnerId ||
                typingUserIds.includes(activePartnerId))
    );
    const isPartnerOnline = Boolean(
        activePartnerId && onlineUserIds.includes(activePartnerId)
    );

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [activeThread.length, activePartner?._id, isPartnerReplying]);

    const visiblePrompts = useMemo(() => {
        const q = promptSearch.trim().toLowerCase();
        const base = q
            ? [...uniquePrompts, ...sharedPrompts].filter(
                  (p) =>
                      p.text.toLowerCase().includes(q) ||
                      p.category.toLowerCase().includes(q)
              )
            : activeCategory === "unique"
              ? uniquePrompts
              : activeCategory === "all"
                ? [...uniquePrompts, ...sharedPrompts]
                : sharedPrompts.filter((p) => p.category === activeCategory);
        return base;
    }, [activeCategory, uniquePrompts, sharedPrompts, promptSearch]);

    const unaskedUniqueCount = useMemo(
        () => uniquePrompts.filter((p) => !sentTextsSet.has(p.text)).length,
        [uniquePrompts, sentTextsSet]
    );

    if (dataLoading && developers.length === 0) {
        return <MessagesSkeleton />;
    }

    const handleSelectConversation = (partnerId) => {
        setSelectedPartnerId(partnerId);
        setMobileShowThread(true);
        setActiveCategory("unique");
        setPromptSearch("");
        setDraft("");
        setSearchParams({ user: partnerId }, { replace: true });
        markConversationRead(partnerId);
    };

    const handleDraftChange = (value) => {
        setDraft(value);
        if (!activePartner) return;
        if (value.trim()) {
            emitTypingStart(activePartner._id);
            if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
            typingTimerRef.current = setTimeout(() => {
                emitTypingStop(activePartner._id);
            }, 1800);
        } else {
            emitTypingStop(activePartner._id);
        }
    };

    const handleSendText = async (e) => {
        e.preventDefault();
        if (!draft.trim() || !activePartner || sendingText) return;
        const text = draft;
        setDraft("");
        emitTypingStop(activePartner._id);
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        setSendingText(true);
        try {
            await sendMessage(activePartner._id, text);
        } catch (err) {
            setDraft(text);
            showToast(err.message || "Could not send message.", {
                type: "error",
            });
        } finally {
            setSendingText(false);
        }
    };

    const handleClearChat = () => {
        if (!activePartner || activeThread.length === 0 || clearingChat) return;
        setConfirmClearOpen(true);
    };

    const confirmClearChat = async () => {
        if (!activePartner || clearingChat) return;
        setClearingChat(true);
        try {
            await clearConversation(activePartner._id);
            showToast("Conversation cleared.", { type: "info" });
            setConfirmClearOpen(false);
        } catch (err) {
            showToast(err.message || "Could not clear conversation.", {
                type: "error",
            });
        } finally {
            setClearingChat(false);
        }
    };

    const handleTapPrompt = async (prompt) => {
        if (!activePartner || sendingPromptId) return;
        setSendingPromptId(prompt.id);
        setReplyingPartnerId(activePartner._id);

        try {
            await sendPrompt(activePartner._id, prompt.id);
            if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
            replyTimerRef.current = setTimeout(() => {
                setReplyingPartnerId("");
            }, 680);
        } catch (err) {
            setReplyingPartnerId("");
            showToast(err.message || "Could not send message.", {
                type: "error",
            });
        } finally {
            setSendingPromptId("");
        }
    };

    const partnerFirstName =
        activePartner?.fullName?.split(" ")[0] || "Developer";

    const tabs = [
        {
            key: "unique",
            label: `For ${partnerFirstName}`,
            count: unaskedUniqueCount,
            total: uniquePrompts.length,
            isUnique: true,
        },
        ...SHARED_CATEGORIES.map((cat) => ({
            key: cat,
            label: cat,
            count: sharedPrompts.filter((p) => p.category === cat).length,
            isUnique: false,
        })),
        {
            key: "all",
            label: "All",
            count: uniquePrompts.length + sharedPrompts.length,
            isUnique: false,
        },
    ];

    return (
        <div className="surface-card flex h-[calc(100vh-8rem)] min-h-[600px] flex-col overflow-hidden rounded-2xl md:flex-row">
            {/* Left Conversation Pane */}
            <aside
                className={`flex h-full w-full flex-col border-white/[0.08] bg-[#0B0D12] md:w-72 md:shrink-0 md:border-r lg:w-80 xl:w-96 ${
                    mobileShowThread ? "hidden md:flex" : "flex"
                }`}
            >
                <div className="border-b border-white/[0.07] p-4">
                    <div className="flex items-center justify-between">
                        <h1 className="font-display text-lg font-bold text-white">
                            Messages
                        </h1>
                        <span
                            className={`inline-flex items-center gap-1.5 font-mono text-[10px] ${
                                socketConnected
                                    ? "text-emerald-400"
                                    : "text-zinc-500"
                            }`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                    socketConnected
                                        ? "live-dot bg-emerald-400"
                                        : "bg-zinc-600"
                                }`}
                            />
                            {socketConnected ? "live" : "sync"}
                        </span>
                    </div>
                    <SearchBar
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Search developers..."
                        className="mt-3 py-2"
                    />
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                    {conversations.length === 0 ? (
                        <div className="p-4">
                            <EmptyState
                                icon={MessageSquare}
                                title="No conversations"
                                description="Once other developers join DevConnect, you can message them here."
                            />
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {conversations.map(
                                ({ partner, lastMessage, unread }) => {
                                    const isActive =
                                        partner._id === activePartnerId;
                                    return (
                                        <button
                                            key={partner._id}
                                            type="button"
                                            onClick={() =>
                                                handleSelectConversation(
                                                    partner._id
                                                )
                                            }
                                            className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${
                                                isActive
                                                    ? "bg-white/[0.08] ring-1 ring-white/[0.1]"
                                                    : "hover:bg-white/[0.03]"
                                            }`}
                                        >
                                            <div
                                                className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br text-xs font-bold ${getAvatarTone(
                                                    partner.fullName
                                                )}`}
                                            >
                                                {getInitials(partner.fullName)}
                                                {unread > 0 ? (
                                                    <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#0B0D12] bg-blue-500" />
                                                ) : onlineUserIds.includes(
                                                      partner._id
                                                  ) ? (
                                                    <span
                                                        title="Online"
                                                        className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0B0D12] bg-emerald-400"
                                                    />
                                                ) : null}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="truncate text-sm font-semibold text-zinc-100">
                                                        {partner.fullName}
                                                    </p>
                                                    {lastMessage && (
                                                        <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                                                            {formatRelativeTime(
                                                                lastMessage.createdAt
                                                            )}
                                                        </span>
                                                    )}
                                                </div>
                                                <p
                                                    className={`mt-0.5 truncate text-xs ${
                                                        unread > 0
                                                            ? "font-medium text-zinc-200"
                                                            : "text-zinc-500"
                                                    }`}
                                                >
                                                    {lastMessage
                                                        ? `${
                                                              lastMessage.senderId ===
                                                              myId
                                                                  ? "You: "
                                                                  : ""
                                                          }${lastMessage.content}`
                                                        : partner.role ||
                                                          "Tap a prompt to start"}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                }
                            )}
                        </div>
                    )}
                </div>
            </aside>

            {/* Right Active Thread + Tap-to-Send Prompts */}
            <section
                className={`flex h-full min-w-0 flex-1 flex-col bg-[#07080B] ${
                    mobileShowThread ? "flex" : "hidden md:flex"
                }`}
            >
                {!activePartner ? (
                    <div className="flex flex-1 items-center justify-center p-6">
                        <EmptyState
                            icon={MessageSquare}
                            title="Select a developer"
                            description="Choose a developer on the left to pick from predefined greetings and project questions."
                        />
                    </div>
                ) : (
                    <>
                        {/* Thread Header */}
                        <div className="flex shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#0B0D12] px-4 py-3 sm:px-6">
                            <div className="flex min-w-0 items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setMobileShowThread(false)}
                                    aria-label="Back to conversations"
                                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/[0.06] hover:text-white md:hidden"
                                >
                                    <ArrowLeft size={18} />
                                </button>

                                <div
                                    className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br text-xs font-bold ${getAvatarTone(
                                        activePartner.fullName
                                    )}`}
                                >
                                    {getInitials(activePartner.fullName)}
                                    {isPartnerOnline && (
                                        <span
                                            title="Online"
                                            className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0B0D12] bg-emerald-400"
                                        />
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-white">
                                        {activePartner.fullName}
                                    </p>
                                    <p className="truncate text-xs text-zinc-500">
                                        {isPartnerReplying ? (
                                            <span className="text-blue-400">
                                                typing...
                                            </span>
                                        ) : isPartnerOnline ? (
                                            <span className="text-emerald-400">
                                                Online
                                            </span>
                                        ) : (
                                            activePartner.role
                                        )}
                                    </p>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                {activeThread.length > 0 && (
                                    <button
                                        type="button"
                                        disabled={clearingChat}
                                        onClick={handleClearChat}
                                        title="Clear conversation"
                                        aria-label="Clear conversation"
                                        className="inline-flex items-center gap-1 rounded-xl border border-white/[0.1] bg-[#07080B] px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-40"
                                    >
                                        <Trash2 size={13} />
                                        <span className="hidden sm:inline">
                                            Clear
                                        </span>
                                    </button>
                                )}
                                <Link
                                    to={`/profile/${activePartner._id}`}
                                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/[0.1] bg-[#07080B] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.2] hover:text-white"
                                >
                                    Profile
                                    <ArrowUpRight size={13} />
                                </Link>
                            </div>
                        </div>

                        {/* Conversation Stream */}
                        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5 sm:px-6">
                            {activeThread.length === 0 && !isPartnerReplying ? (
                                <div className="flex h-full items-center justify-center">
                                    <div className="max-w-sm rounded-2xl border border-dashed border-white/[0.1] bg-[#0B0D12] px-6 py-8 text-center">
                                        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/10 text-blue-400">
                                            <Sparkles size={19} />
                                        </div>
                                        <h3 className="font-display text-base font-semibold text-white">
                                            Start chatting with{" "}
                                            {partnerFirstName}
                                        </h3>
                                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                                            Type a normal message below or open
                                            the predefined prompt picker for
                                            greetings and project questions.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setPromptsOpen(true)}
                                            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3.5 py-2 text-xs font-medium text-blue-300 transition hover:bg-blue-500/20"
                                        >
                                            <Sparkles size={13} />
                                            Browse{" "}
                                            {sharedPrompts.length +
                                                uniquePrompts.length ||
                                                30}{" "}
                                            Quick Prompts
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                activeThread.map((msg) => {
                                    const isMine = msg.senderId === myId;
                                    return (
                                        <div
                                            key={msg._id}
                                            className={`animate-message-in flex ${
                                                isMine
                                                    ? "justify-end"
                                                    : "justify-start"
                                            }`}
                                        >
                                            <div
                                                className={`max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[70%] ${
                                                    isMine
                                                        ? "rounded-br-md bg-blue-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                                                        : "rounded-bl-md border border-white/[0.08] bg-[#11141C] text-zinc-200"
                                                }`}
                                            >
                                                <p className="text-sm leading-relaxed">
                                                    {msg.content}
                                                </p>
                                                <p
                                                    className={`mt-1 font-mono text-[10px] ${
                                                        isMine
                                                            ? "text-blue-100/70"
                                                            : "text-zinc-500"
                                                    }`}
                                                >
                                                    {formatRelativeTime(
                                                        msg.createdAt
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}

                            {/* Typing indicator while reply is revealed */}
                            {isPartnerReplying && (
                                <div className="animate-message-in flex justify-start">
                                    <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/[0.08] bg-[#11141C] px-4 py-3">
                                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:0ms]" />
                                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:150ms]" />
                                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:300ms]" />
                                    </div>
                                </div>
                            )}

                            <div ref={bottomRef} />
                        </div>

                        {/* Collapsible Prompt Tray + Free-Text Composer */}
                        <div className="shrink-0 border-t border-white/[0.08] bg-[#0B0D12]">
                            {promptsOpen && (
                                <div className="animate-fade-in space-y-3 border-b border-white/[0.07] px-4 pb-3.5 pt-3 sm:px-5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <Sparkles
                                                size={13}
                                                className="shrink-0 text-blue-400"
                                            />
                                            <span className="truncate text-xs font-medium text-zinc-200">
                                                Quick Prompts
                                            </span>
                                            <span className="hidden rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline-flex">
                                                {sharedPrompts.length} shared ·{" "}
                                                {uniquePrompts.length} unique
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPromptsOpen(false)
                                            }
                                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/[0.08] bg-[#07080B] px-2 py-1 text-[11px] font-medium text-zinc-400 transition hover:border-white/[0.16] hover:text-zinc-100"
                                        >
                                            Hide
                                            <ChevronDown size={13} />
                                        </button>
                                    </div>

                                    {/* Prompt Search + Category Tabs */}
                                    <SearchBar
                                        value={promptSearch}
                                        onChange={setPromptSearch}
                                        placeholder="Filter prompts (e.g. stack, repo, call, timeline)..."
                                        className="py-1.5"
                                    />

                                    {!promptSearch.trim() && (
                                        <div className="flex gap-1.5 overflow-x-auto pb-1">
                                            {tabs.map((tab) => {
                                                const active =
                                                    activeCategory === tab.key;
                                                return (
                                                    <button
                                                        key={tab.key}
                                                        type="button"
                                                        onClick={() =>
                                                            setActiveCategory(
                                                                tab.key
                                                            )
                                                        }
                                                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                                                            active
                                                                ? tab.isUnique
                                                                    ? "border-blue-500/40 bg-blue-500/15 text-blue-300"
                                                                    : "border-white/[0.18] bg-white/[0.09] text-white"
                                                                : "border-white/[0.07] bg-[#07080B] text-zinc-400 hover:border-white/[0.14] hover:text-zinc-200"
                                                        }`}
                                                    >
                                                        {tab.isUnique && (
                                                            <Sparkles size={11} />
                                                        )}
                                                        <span>{tab.label}</span>
                                                        <span className="font-mono text-[10px] opacity-75">
                                                            {tab.isUnique &&
                                                            tab.total > 0
                                                                ? `${tab.count} left`
                                                                : tab.count}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {/* Prompt Cards */}
                                    {promptsLoading ? (
                                        <div className="grid gap-2 sm:grid-cols-2">
                                            {[0, 1, 2, 3].map((i) => (
                                                <Skeleton
                                                    key={i}
                                                    className="h-12 w-full rounded-xl"
                                                />
                                            ))}
                                        </div>
                                    ) : promptsError ? (
                                        <div className="flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                                            <AlertTriangle
                                                size={14}
                                                className="shrink-0 text-rose-400"
                                            />
                                            <span>{promptsError}</span>
                                        </div>
                                    ) : visiblePrompts.length === 0 ? (
                                        <p className="rounded-xl border border-dashed border-white/[0.1] bg-[#07080B] px-4 py-5 text-center text-xs text-zinc-500">
                                            No prompts match &ldquo;{promptSearch}&rdquo;.
                                        </p>
                                    ) : (
                                        <div className="grid max-h-48 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                                            {visiblePrompts.map((prompt) => {
                                                const alreadySent =
                                                    sentTextsSet.has(
                                                        prompt.text
                                                    );
                                                const isSending =
                                                    sendingPromptId ===
                                                    prompt.id;
                                                const isUnique =
                                                    prompt.scope === "unique";
                                                const showCategory =
                                                    activeCategory === "all" ||
                                                    Boolean(
                                                        promptSearch.trim()
                                                    );

                                                return (
                                                    <button
                                                        key={prompt.id}
                                                        type="button"
                                                        disabled={Boolean(
                                                            sendingPromptId ||
                                                                isPartnerReplying
                                                        )}
                                                        onClick={() =>
                                                            handleTapPrompt(
                                                                prompt
                                                            )
                                                        }
                                                        className={`group flex items-start justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${
                                                            isUnique
                                                                ? "border-blue-500/20 bg-blue-500/[0.06] hover:border-blue-400/45 hover:bg-blue-500/[0.12]"
                                                                : "border-white/[0.08] bg-[#07080B] hover:border-white/[0.2] hover:bg-white/[0.04]"
                                                        }`}
                                                    >
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-xs font-medium leading-snug text-zinc-100">
                                                                {prompt.text}
                                                            </p>
                                                            {(showCategory ||
                                                                alreadySent) && (
                                                                <div className="mt-1 flex items-center gap-2 font-mono text-[10px]">
                                                                    {showCategory && (
                                                                        <span
                                                                            className={
                                                                                isUnique
                                                                                    ? "text-blue-400"
                                                                                    : "text-zinc-500"
                                                                            }
                                                                        >
                                                                            {
                                                                                prompt.category
                                                                            }
                                                                        </span>
                                                                    )}
                                                                    {alreadySent && (
                                                                        <span className="inline-flex items-center gap-0.5 text-emerald-400">
                                                                            <Check
                                                                                size={
                                                                                    10
                                                                                }
                                                                            />
                                                                            Sent
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <span
                                                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                                                                isUnique
                                                                    ? "border-blue-500/30 bg-blue-500/15 text-blue-300 group-hover:bg-blue-600 group-hover:text-white"
                                                                    : "border-white/[0.08] bg-white/[0.04] text-zinc-400 group-hover:border-blue-500/40 group-hover:bg-blue-600 group-hover:text-white"
                                                            }`}
                                                        >
                                                            {isSending ? (
                                                                <span className="h-3 w-3 animate-spin rounded-full border border-current border-t-transparent" />
                                                            ) : (
                                                                <Send
                                                                    size={11}
                                                                />
                                                            )}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Free-Text Message Composer */}
                            <form
                                onSubmit={handleSendText}
                                className="flex items-center gap-2 p-3 sm:px-5 sm:py-3.5"
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPromptsOpen((prev) => !prev)
                                    }
                                    aria-expanded={promptsOpen}
                                    title="Toggle predefined prompts"
                                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition ${
                                        promptsOpen
                                            ? "border-blue-500/40 bg-blue-500/15 text-blue-300"
                                            : "border-white/[0.1] bg-[#07080B] text-zinc-300 hover:border-white/[0.2] hover:text-white"
                                    }`}
                                >
                                    <Sparkles size={14} />
                                    <span className="hidden sm:inline">
                                        Prompts
                                    </span>
                                    {promptsOpen ? (
                                        <ChevronDown size={13} />
                                    ) : (
                                        <ChevronUp size={13} />
                                    )}
                                </button>

                                <input
                                    type="text"
                                    value={draft}
                                    onChange={(e) =>
                                        handleDraftChange(e.target.value)
                                    }
                                    placeholder={`Message ${partnerFirstName} or pick a prompt...`}
                                    className="min-w-0 flex-1 rounded-xl border border-white/[0.09] bg-[#07080B] px-4 py-2.5 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-blue-500/70"
                                />

                                <button
                                    type="submit"
                                    disabled={!draft.trim() || sendingText}
                                    aria-label="Send message"
                                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {sendingText ? (
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    ) : (
                                        <Send size={15} />
                                    )}
                                </button>
                            </form>
                        </div>
                    </>
                )}
            </section>

            <ConfirmModal
                isOpen={confirmClearOpen}
                onClose={() => setConfirmClearOpen(false)}
                onConfirm={confirmClearChat}
                title="Clear conversation?"
                message={`All messages with ${
                    activePartner?.fullName || "this developer"
                } will be permanently deleted.`}
                confirmLabel="Clear Chat"
                loading={clearingChat}
            />
        </div>
    );
}

export default Messages;
