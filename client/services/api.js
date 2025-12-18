const API_URL = 'http://localhost:3000/api';

export const api = {
    // Session Management
    getCurrentUser: async () => {
        const stored = localStorage.getItem('ingres_session_user');
        return stored ? JSON.parse(stored) : null;
    },

    login: async (email, password) => {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) throw { message: data.message, status: res.status };

        localStorage.setItem('ingres_session_user', JSON.stringify(data));
        return data;
    },

    register: async (name, email, password) => {
        const res = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        if (!res.ok) throw { message: data.message || "Registration failed", status: res.status };

        // Auto login after register (optional, but consistent with old logic mostly)
        localStorage.setItem('ingres_session_user', JSON.stringify(data));
        return data;
    },

    logout: async () => {
        localStorage.removeItem('ingres_session_user');
        return true;
    },

    updateProfile: async (userId, updates, newPassword) => {
        const payload = { ...updates };
        if (newPassword) payload.password = newPassword;

        const res = await fetch(`${API_URL}/users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw { message: data.message, status: res.status };

        localStorage.setItem('ingres_session_user', JSON.stringify(data));
        return data;
    },

    forgotPassword: async (email) => {
        // Simulation only
        return "Password reset link sent to your email.";
    },

    // Admin
    getAllUsers: async () => {
        const res = await fetch(`${API_URL}/admin/users`);
        return res.json();
    },

    deleteUser: async (userId) => {
        const res = await fetch(`${API_URL}/admin/users/${userId}`, { method: 'DELETE' });
        if (!res.ok) throw { message: "Failed to delete" };
    },

    updateUserRole: async (userId, role) => {
        const res = await fetch(`${API_URL}/admin/users/${userId}/role`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role })
        });
        if (!res.ok) throw { message: "Failed to update role" };
    },

    // Chat
    getHistory: async (userId) => {
        const res = await fetch(`${API_URL}/chats?userId=${userId}`);
        return res.json();
    },

    saveChatSession: async (userId, messages, sessionId) => {
        const res = await fetch(`${API_URL}/chats`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, messages, sessionId })
        });
        const data = await res.json();
        return data.sessionId;
    },

    updateChatTitle: async (userId, sessionId, newTitle) => {
        await fetch(`${API_URL}/chats/${sessionId}/title`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: newTitle })
        });
    },

    deleteChatSession: async (userId, sessionId) => {
        await fetch(`${API_URL}/chats/${sessionId}`, { method: 'DELETE' });
    },

    // Rate Limit (Mocked Client Side for now or simple pass-through)
    checkRateLimit: (userId) => {
        // For now, return true to avoid breaking sync usage in UI. 
        // Real rate limiting is enforced by server but UI might check this before sending.
        return true;
    },
    incrementRateLimit: (userId) => {
        // No-op
    },

    // Notes
    getNotes: async (userId) => {
        const res = await fetch(`${API_URL}/notes?userId=${userId}`);
        return res.json();
    },

    createNote: async (userId, title, content) => {
        const res = await fetch(`${API_URL}/notes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, title, content })
        });
        return res.json();
    },

    deleteNote: async (userId, noteId) => {
        await fetch(`${API_URL}/notes/${noteId}`, { method: 'DELETE' });
    },

    // AI Chat Stream
    sendMessageStream: async function* (message, mode, history) {
        const response = await fetch(`${API_URL}/chat/stream`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, mode, history }) // Pass history to context window
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n\n');
            buffer = lines.pop() || ''; // Keep partial line in buffer

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const dataStr = line.slice(6);
                    if (dataStr.trim() === '[DONE]') return;
                    try {
                        const data = JSON.parse(dataStr);
                        if (data.error) throw new Error(data.error);
                        // Yield object matching SDK structure loosely
                        if (data.text) yield { text: data.text };
                    } catch (e) {
                        console.error("Stream parse error", e);
                    }
                }
            }
        }
    }
};
