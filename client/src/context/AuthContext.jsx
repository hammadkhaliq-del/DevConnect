import {
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { io } from "socket.io-client";
import {
    TOKEN_KEY,
    authAPI,
    getApiErrorMessage,
    messagesAPI,
    projectsAPI,
    requestsAPI,
    usersAPI,
} from "../services/api";
import { extractId } from "../utils/helpers";
import { AuthContext } from "./contexts";

function normalizeProject(proj) {
    const ownerObj =
        proj.owner && typeof proj.owner === "object" ? proj.owner : null;
    const members = Array.isArray(proj.members)
        ? proj.members.map((m) => {
              if (m && typeof m === "object" && m._id) {
                  return {
                      userId: m._id,
                      user: m,
                      role: m.role || "Contributor",
                  };
              }
              return { userId: extractId(m), user: null, role: "Contributor" };
          })
        : [];

    return {
        ...proj,
        owner: ownerObj,
        ownerId: extractId(proj.ownerId || proj.owner),
        members,
    };
}

function normalizeRequest(req) {
    return {
        ...req,
        project:
            req.project && typeof req.project === "object" ? req.project : null,
        projectId: extractId(req.projectId || req.project),
        applicant:
            req.applicant && typeof req.applicant === "object"
                ? req.applicant
                : null,
        applicantId: extractId(req.applicantId || req.applicant),
    };
}

function normalizeMessage(msg) {
    return {
        ...msg,
        senderId: extractId(msg.senderId || msg.sender),
        receiverId: extractId(msg.receiverId || msg.receiver),
    };
}

export function AuthProvider({ children }) {
    const [token, setToken] = useState(
        () => localStorage.getItem(TOKEN_KEY) || ""
    );
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [dataLoading, setDataLoading] = useState(false);
    const [dataError, setDataError] = useState("");
    const [socketConnected, setSocketConnected] = useState(false);
    const [onlineUserIds, setOnlineUserIds] = useState([]);
    const [typingUserIds, setTypingUserIds] = useState([]);

    const [developers, setDevelopers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [requests, setRequests] = useState([]);
    const [messages, setMessages] = useState([]);

    const socketRef = useRef(null);

    const clearSessionData = useCallback(() => {
        setDevelopers([]);
        setProjects([]);
        setRequests([]);
        setMessages([]);
        setDataError("");
        setSocketConnected(false);
        setOnlineUserIds([]);
        setTypingUserIds([]);
    }, []);

    const refreshData = useCallback(async () => {
        setDataLoading(true);
        setDataError("");
        try {
            const [usersRes, projectsRes, requestsRes, convRes] =
                await Promise.all([
                    usersAPI.getAll(),
                    projectsAPI.getAll(),
                    requestsAPI.getAll(),
                    messagesAPI.getConversations(),
                ]);

            setDevelopers(Array.isArray(usersRes.data) ? usersRes.data : []);
            setProjects(
                Array.isArray(projectsRes.data)
                    ? projectsRes.data.map(normalizeProject)
                    : []
            );
            setRequests(
                Array.isArray(requestsRes.data)
                    ? requestsRes.data.map(normalizeRequest)
                    : []
            );

            if (Array.isArray(convRes.data) && convRes.data.length > 0) {
                const threadResponses = await Promise.all(
                    convRes.data.map((conv) =>
                        messagesAPI
                            .getThread(
                                extractId(conv.partner?._id || conv.partnerId)
                            )
                            .then((res) =>
                                Array.isArray(res.data) ? res.data : []
                            )
                            .catch(() => [])
                    )
                );
                const seen = new Set();
                const merged = [];
                for (const raw of threadResponses.flat()) {
                    const msg = normalizeMessage(raw);
                    if (!seen.has(msg._id)) {
                        seen.add(msg._id);
                        merged.push(msg);
                    }
                }
                setMessages(merged);
            } else {
                setMessages([]);
            }
        } catch (err) {
            setDataError(
                getApiErrorMessage(
                    err,
                    "Failed to load workspace data from the server."
                )
            );
        } finally {
            setDataLoading(false);
        }
    }, []);

    // Verify stored JWT on mount
    useEffect(() => {
        let active = true;

        async function bootstrap() {
            const savedToken = localStorage.getItem(TOKEN_KEY);
            if (!savedToken) {
                if (active) setLoading(false);
                return;
            }

            try {
                const res = await authAPI.me();
                if (!active) return;
                setUser(res.data.user || res.data);
                setToken(savedToken);
                await refreshData();
            } catch (err) {
                if (!active) return;
                if (err.response?.status === 401) {
                    localStorage.removeItem(TOKEN_KEY);
                    setToken("");
                    setUser(null);
                    clearSessionData();
                } else {
                    setDataError(
                        getApiErrorMessage(
                            err,
                            "Unable to verify your session."
                        )
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        bootstrap();
        return () => {
            active = false;
        };
    }, [refreshData, clearSessionData]);

    // Real-time Socket.io connection when authenticated
    useEffect(() => {
        if (!user || !token) {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
            return;
        }

        const socketUrl =
            import.meta.env.VITE_SOCKET_URL || window.location.origin;
        const socket = io(socketUrl, {
            auth: { token },
            transports: ["websocket", "polling"],
        });

        socketRef.current = socket;

        socket.on("connect", () => setSocketConnected(true));
        socket.on("disconnect", () => {
            setSocketConnected(false);
            setOnlineUserIds([]);
            setTypingUserIds([]);
        });
        socket.on("connect_error", () => setSocketConnected(false));

        socket.on("online_users", (ids) => {
            setOnlineUserIds(Array.isArray(ids) ? ids.map(String) : []);
        });

        socket.on("typing_start", ({ senderId }) => {
            if (!senderId) return;
            const id = String(senderId);
            setTypingUserIds((prev) =>
                prev.includes(id) ? prev : [...prev, id]
            );
        });

        socket.on("typing_stop", ({ senderId }) => {
            if (!senderId) return;
            const id = String(senderId);
            setTypingUserIds((prev) => prev.filter((item) => item !== id));
        });

        socket.on("new_message", (rawMsg) => {
            const incoming = normalizeMessage(rawMsg);
            setMessages((prev) => {
                if (prev.some((m) => m._id === incoming._id)) return prev;
                return [...prev, incoming];
            });
            setTypingUserIds((prev) =>
                prev.filter((item) => item !== incoming.senderId)
            );
        });

        return () => {
            socket.disconnect();
            socketRef.current = null;
            setSocketConnected(false);
            setOnlineUserIds([]);
            setTypingUserIds([]);
        };
    }, [user, token]);

    const emitTypingStart = useCallback((receiverId) => {
        if (socketRef.current && receiverId) {
            socketRef.current.emit("typing_start", { receiverId });
        }
    }, []);

    const emitTypingStop = useCallback((receiverId) => {
        if (socketRef.current && receiverId) {
            socketRef.current.emit("typing_stop", { receiverId });
        }
    }, []);

    const login = useCallback(
        async (email, password) => {
            try {
                const res = await authAPI.login({ email, password });
                const newToken = res.data.token;
                const loggedInUser = res.data.user;
                localStorage.setItem(TOKEN_KEY, newToken);
                setToken(newToken);
                setUser(loggedInUser);
                await refreshData();
                return loggedInUser;
            } catch (err) {
                throw new Error(
                    getApiErrorMessage(err, "Invalid email or password."),
                    { cause: err }
                );
            }
        },
        [refreshData]
    );

    const register = useCallback(
        async ({ fullName, email, role, password }) => {
            try {
                const res = await authAPI.register({
                    fullName,
                    email,
                    role,
                    password,
                });
                const newToken = res.data.token;
                const newUser = res.data.user;
                localStorage.setItem(TOKEN_KEY, newToken);
                setToken(newToken);
                setUser(newUser);
                await refreshData();
                return newUser;
            } catch (err) {
                throw new Error(
                    getApiErrorMessage(err, "Unable to create account."),
                    { cause: err }
                );
            }
        },
        [refreshData]
    );

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken("");
        setUser(null);
        clearSessionData();
        if (socketRef.current) {
            socketRef.current.disconnect();
            socketRef.current = null;
        }
    }, [clearSessionData]);

    const createProject = useCallback(async (payload) => {
        try {
            const res = await projectsAPI.create(payload);
            const created = normalizeProject(res.data);
            setProjects((prev) => [created, ...prev]);
            return created;
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not create project."),
                { cause: err }
            );
        }
    }, []);

    const deleteProject = useCallback(async (projectId) => {
        try {
            await projectsAPI.remove(projectId);
            setProjects((prev) => prev.filter((p) => p._id !== projectId));
            setRequests((prev) =>
                prev.filter((r) => r.projectId !== projectId)
            );
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not delete project."),
                { cause: err }
            );
        }
    }, []);

    const updateProject = useCallback(async (projectId, payload) => {
        try {
            const res = await projectsAPI.update(projectId, payload);
            const updated = normalizeProject(res.data);
            setProjects((prev) =>
                prev.map((p) => (p._id === projectId ? updated : p))
            );
            return updated;
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not update project."),
                { cause: err }
            );
        }
    }, []);

    const removeProjectMember = useCallback(async (projectId, memberId) => {
        try {
            const res = await projectsAPI.removeMember(projectId, memberId);
            const updated = normalizeProject(res.data);
            setProjects((prev) =>
                prev.map((p) => (p._id === projectId ? updated : p))
            );
            return updated;
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not update team roster."),
                { cause: err }
            );
        }
    }, []);

    const addProjectMilestone = useCallback(async (projectId, title) => {
        try {
            const res = await projectsAPI.addMilestone(projectId, title);
            const updated = normalizeProject(res.data);
            setProjects((prev) =>
                prev.map((p) => (p._id === projectId ? updated : p))
            );
            return updated;
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not add milestone."),
                { cause: err }
            );
        }
    }, []);

    const updateProjectMilestone = useCallback(
        async (projectId, milestoneId, data) => {
            try {
                const res = await projectsAPI.updateMilestone(
                    projectId,
                    milestoneId,
                    data
                );
                const updated = normalizeProject(res.data);
                setProjects((prev) =>
                    prev.map((p) => (p._id === projectId ? updated : p))
                );
                return updated;
            } catch (err) {
                throw new Error(
                    getApiErrorMessage(err, "Could not update milestone."),
                    { cause: err }
                );
            }
        },
        []
    );

    const deleteProjectMilestone = useCallback(
        async (projectId, milestoneId) => {
            try {
                const res = await projectsAPI.deleteMilestone(
                    projectId,
                    milestoneId
                );
                const updated = normalizeProject(res.data);
                setProjects((prev) =>
                    prev.map((p) => (p._id === projectId ? updated : p))
                );
                return updated;
            } catch (err) {
                throw new Error(
                    getApiErrorMessage(err, "Could not delete milestone."),
                    { cause: err }
                );
            }
        },
        []
    );

    const applyToProject = useCallback(
        async (projectId, { roleApplied, message }) => {
            try {
                const res = await projectsAPI.apply(projectId, {
                    roleApplied,
                    message,
                });
                const created = normalizeRequest(res.data);
                setRequests((prev) => [created, ...prev]);
                return created;
            } catch (err) {
                throw new Error(
                    getApiErrorMessage(err, "Could not submit application."),
                    { cause: err }
                );
            }
        },
        []
    );

    const respondToRequest = useCallback(async (requestId, status) => {
        try {
            const res = await requestsAPI.respond(requestId, status);
            const updatedReq = normalizeRequest(res.data.request || res.data);
            setRequests((prev) =>
                prev.map((r) => (r._id === requestId ? updatedReq : r))
            );
            if (res.data.project) {
                const updatedProj = normalizeProject(res.data.project);
                setProjects((prev) =>
                    prev.map((p) =>
                        p._id === updatedProj._id ? updatedProj : p
                    )
                );
            }
            return updatedReq;
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not update request."),
                { cause: err }
            );
        }
    }, []);

    const withdrawRequest = useCallback(async (requestId) => {
        try {
            await requestsAPI.withdraw(requestId);
            setRequests((prev) => prev.filter((r) => r._id !== requestId));
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not withdraw application."),
                { cause: err }
            );
        }
    }, []);

    const updateProfile = useCallback(async (payload) => {
        try {
            const res = await usersAPI.updateProfile(payload);
            const updated = res.data;
            setUser(updated);
            setDevelopers((prev) =>
                prev.map((dev) =>
                    dev._id === updated._id ? { ...dev, ...updated } : dev
                )
            );
            return updated;
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not update profile."),
                { cause: err }
            );
        }
    }, []);

    const toggleSavedProject = useCallback(async (projectId) => {
        try {
            const res = await usersAPI.toggleSavedProject(projectId);
            const nextSaved = Array.isArray(res.data?.savedProjects)
                ? res.data.savedProjects.map(extractId)
                : [];
            setUser((prev) =>
                prev ? { ...prev, savedProjects: nextSaved } : prev
            );
            return Boolean(res.data?.saved);
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not update saved projects."),
                { cause: err }
            );
        }
    }, []);

    const sendMessage = useCallback(async (receiverId, content) => {
        const trimmed = content.trim();
        if (!trimmed) return null;

        try {
            const res = await messagesAPI.send(receiverId, trimmed);
            const sent = normalizeMessage(res.data);
            setMessages((prev) => {
                if (prev.some((m) => m._id === sent._id)) return prev;
                return [...prev, sent];
            });
            return sent;
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not send message."),
                { cause: err }
            );
        }
    }, []);

    const sendPrompt = useCallback(async (receiverId, promptId) => {
        try {
            const res = await messagesAPI.sendPrompt(receiverId, promptId);
            const sent = res.data?.sent ? normalizeMessage(res.data.sent) : null;
            const reply = res.data?.reply
                ? normalizeMessage(res.data.reply)
                : null;

            if (sent) {
                setMessages((prev) => {
                    if (prev.some((m) => m._id === sent._id)) return prev;
                    return [...prev, sent];
                });
            }

            if (reply) {
                setTimeout(() => {
                    setMessages((prev) => {
                        if (prev.some((m) => m._id === reply._id)) return prev;
                        return [...prev, reply];
                    });
                }, 650);
            }

            return { sent, reply };
        } catch (err) {
            throw new Error(
                getApiErrorMessage(err, "Could not send prompt."),
                { cause: err }
            );
        }
    }, []);

    const clearConversation = useCallback(
        async (partnerId) => {
            if (!user) return;
            const myId = user._id;
            try {
                await messagesAPI.clearThread(partnerId);
                setMessages((prev) =>
                    prev.filter(
                        (m) =>
                            !(
                                (m.senderId === myId &&
                                    m.receiverId === partnerId) ||
                                (m.senderId === partnerId &&
                                    m.receiverId === myId)
                            )
                    )
                );
            } catch (err) {
                throw new Error(
                    getApiErrorMessage(err, "Could not clear conversation."),
                    { cause: err }
                );
            }
        },
        [user]
    );

    const markConversationRead = useCallback(
        (partnerId) => {
            if (!partnerId || !user) return;
            const myId = user._id;
            let hasUnread = false;
            setMessages((prev) => {
                const next = prev.map((m) => {
                    if (
                        m.senderId === partnerId &&
                        m.receiverId === myId &&
                        !m.read
                    ) {
                        hasUnread = true;
                        return { ...m, read: true };
                    }
                    return m;
                });
                return hasUnread ? next : prev;
            });
            messagesAPI.getThread(partnerId).catch(() => {});
        },
        [user]
    );

    const getDeveloperById = useCallback(
        (id) => {
            if (!id || id === "me") return user;
            return developers.find((dev) => dev._id === id) || null;
        },
        [developers, user]
    );

    const getProjectById = useCallback(
        (id) => projects.find((proj) => proj._id === id) || null,
        [projects]
    );

    const unreadCount = useMemo(() => {
        if (!user) return 0;
        return messages.filter(
            (m) => m.receiverId === user._id && !m.read
        ).length;
    }, [messages, user]);

    const value = useMemo(
        () => ({
            user,
            token,
            loading,
            dataLoading,
            dataError,
            socketConnected,
            onlineUserIds,
            typingUserIds,
            isAuthenticated: Boolean(user),
            developers,
            projects,
            requests,
            messages,
            unreadCount,
            login,
            register,
            logout,
            refreshData,
            createProject,
            updateProject,
            removeProjectMember,
            addProjectMilestone,
            updateProjectMilestone,
            deleteProjectMilestone,
            deleteProject,
            applyToProject,
            respondToRequest,
            withdrawRequest,
            updateProfile,
            toggleSavedProject,
            sendMessage,
            sendPrompt,
            clearConversation,
            emitTypingStart,
            emitTypingStop,
            markConversationRead,
            getDeveloperById,
            getProjectById,
        }),
        [
            user,
            token,
            loading,
            dataLoading,
            dataError,
            socketConnected,
            onlineUserIds,
            typingUserIds,
            developers,
            projects,
            requests,
            messages,
            unreadCount,
            login,
            register,
            logout,
            refreshData,
            createProject,
            updateProject,
            removeProjectMember,
            addProjectMilestone,
            updateProjectMilestone,
            deleteProjectMilestone,
            deleteProject,
            applyToProject,
            respondToRequest,
            withdrawRequest,
            updateProfile,
            toggleSavedProject,
            sendMessage,
            sendPrompt,
            clearConversation,
            emitTypingStart,
            emitTypingStop,
            markConversationRead,
            getDeveloperById,
            getProjectById,
        ]
    );

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
