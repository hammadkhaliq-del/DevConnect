import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";
export const TOKEN_KEY = "devconnect_token";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 10000,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export function getApiErrorMessage(error, fallback = "Something went wrong.") {
    if (!error) return fallback;
    if (error.response?.data?.message) {
        return error.response.data.message;
    }
    if (error.response?.status === 502 || error.response?.status === 503 || error.response?.status === 504) {
        return "Cannot reach the DevConnect API server. Make sure the backend is running.";
    }
    if (error.code === "ERR_NETWORK" || !error.response) {
        return "Cannot connect to the API server. Start the backend on port 5000 and try again.";
    }
    return fallback;
}

export const publicAPI = {
    getStats: () => api.get("/stats"),
    health: () => api.get("/health"),
};

export const authAPI = {
    register: (data) => api.post("/auth/register", data),
    login: (data) => api.post("/auth/login", data),
    me: () => api.get("/auth/me"),
};

export const usersAPI = {
    getAll: (params) => api.get("/users", { params }),
    getById: (id) => api.get(`/users/${id}`),
    updateProfile: (data) => api.put("/users/profile", data),
    toggleSavedProject: (projectId) => api.post(`/users/saved/${projectId}`),
};

export const projectsAPI = {
    getAll: (params) => api.get("/projects", { params }),
    getById: (id) => api.get(`/projects/${id}`),
    create: (data) => api.post("/projects", data),
    update: (id, data) => api.put(`/projects/${id}`, data),
    remove: (id) => api.delete(`/projects/${id}`),
    removeMember: (id, memberId) =>
        api.delete(`/projects/${id}/members/${memberId}`),
    addMilestone: (id, title) =>
        api.post(`/projects/${id}/milestones`, { title }),
    updateMilestone: (id, milestoneId, data) =>
        api.patch(`/projects/${id}/milestones/${milestoneId}`, data),
    deleteMilestone: (id, milestoneId) =>
        api.delete(`/projects/${id}/milestones/${milestoneId}`),
    apply: (id, data) => api.post(`/projects/${id}/apply`, data),
};

export const requestsAPI = {
    getAll: () => api.get("/requests"),
    respond: (requestId, status) =>
        api.patch(`/requests/${requestId}`, { status }),
    withdraw: (requestId) => api.delete(`/requests/${requestId}`),
};

export const messagesAPI = {
    getConversations: () => api.get("/messages/conversations"),
    getPrompts: (userId) => api.get(`/messages/prompts/${userId}`),
    getThread: (userId) => api.get(`/messages/${userId}`),
    send: (userId, content) => api.post(`/messages/${userId}`, { content }),
    sendPrompt: (userId, promptId) =>
        api.post(`/messages/${userId}`, { promptId }),
    clearThread: (userId) => api.delete(`/messages/${userId}`),
};

export default api;
