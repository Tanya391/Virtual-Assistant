const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const PORT = 3000;

// Initialize GenAI
// IMPORTANT: Set GEMINI_API_KEY environment variable before running
// Example: set GEMINI_API_KEY=your_key_here (Windows) or export GEMINI_API_KEY=your_key_here (Mac/Linux)
const apiKey = process.env.GEMINI_API_KEY || "YOUR_API_KEY";
if (apiKey === "YOUR_API_KEY") {
    console.warn("⚠️  WARNING: GEMINI_API_KEY not set. AI chat will not work until you set it.");
}
const ai = new GoogleGenAI({ apiKey });
const MODEL_NAME = 'gemini-2.0-flash-exp';

// Middleware
app.use(cors());
app.use(bodyParser.json());


// --- DATABASE (Simple JSON File) ---
const DB_FILE = path.join(__dirname, 'database.json');

// Initialize DB if not exists
if (!fs.existsSync(DB_FILE)) {
    const initialData = {
        users: [],
        chats: [],
        notes: [],
        rateLimits: {}
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
}

// Helper to read/write DB
const getDb = () => JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
const saveDb = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// --- HELPER FUNCTIONS ---
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// --- AUTH ROUTES ---

// Login
app.post('/api/login', async (req, res) => {
    await delay(500);
    const { email, password } = req.body;
    const db = getDb();

    // Specially requested Admin Backdoor
    if (email === 'admin@gmail.com' && password === '123') {
        let adminUser = db.users.find(u => u.email === 'admin@gmail.com');
        if (!adminUser) {
            adminUser = {
                id: 'admin_master_' + Date.now(),
                name: 'Admin',
                email: 'admin@gmail.com',
                role: 'admin',
                passwordHash: Buffer.from('123').toString('base64'),
                createdAt: Date.now()
            };
            db.users.push(adminUser);
            saveDb(db);
        }
        return res.json(adminUser);
    }

    const user = db.users.find(u => u.email === email && u.passwordHash === Buffer.from(password).toString('base64'));

    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    res.json(user);
});

// Register
app.post('/api/register', async (req, res) => {
    await delay(500);
    const { name, email, password } = req.body;
    const db = getDb();

    if (db.users.find(u => u.email === email)) {
        return res.status(400).json({ message: "Email already exists" });
    }

    const newUser = {
        id: 'user_' + Date.now(),
        name,
        email,
        role: email.includes('admin') ? 'admin' : 'user',
        passwordHash: Buffer.from(password).toString('base64'),
        createdAt: Date.now()
    };

    db.users.push(newUser);
    saveDb(db);
    res.json(newUser);
});

// Update Profile
app.put('/api/users/:id', async (req, res) => {
    await delay(500);
    const { id } = req.params;
    const updates = req.body; // { name, email, password }
    const db = getDb();

    const idx = db.users.findIndex(u => u.id === id);
    if (idx === -1) return res.status(404).json({ message: "User not found" });

    const updatedUser = { ...db.users[idx], ...updates };

    // Handle specific password update logic from frontend if passed separately, 
    // but here we assume 'updates' contains the raw fields.
    // If password is being updated:
    if (updates.password) {
        updatedUser.passwordHash = Buffer.from(updates.password).toString('base64');
        delete updatedUser.password;
    }

    db.users[idx] = updatedUser;
    saveDb(db);
    res.json(updatedUser);
});

// --- ADMIN ROUTES ---

app.get('/api/admin/users', async (req, res) => {
    await delay(500);
    // In a real app, verify Admin token here.
    // For now, trust the caller or send a header 'x-user-role'
    // But since we are simplifying, we'll just return data.
    const db = getDb();
    res.json(db.users);
});

app.delete('/api/admin/users/:id', async (req, res) => {
    await delay(500);
    const { id } = req.params;
    const db = getDb();

    db.users = db.users.filter(u => u.id !== id);
    db.chats = db.chats.filter(c => c.userId !== id);
    db.notes = db.notes.filter(n => n.userId !== id);

    saveDb(db);
    res.json({ success: true });
});

app.put('/api/admin/users/:id/role', async (req, res) => {
    await delay(300);
    const { id } = req.params;
    const { role } = req.body;
    const db = getDb();

    const user = db.users.find(u => u.id === id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.role = role;
    saveDb(db);
    res.json({ success: true });
});

// --- CHAT ROUTES ---

app.get('/api/chats', async (req, res) => {
    const { userId } = req.query;
    await delay(300);
    const db = getDb();

    const userChats = db.chats
        .filter(c => c.userId === userId)
        .sort((a, b) => b.updatedAt - a.updatedAt);

    res.json(userChats);
});

app.post('/api/chats', async (req, res) => {
    const { userId, messages, sessionId } = req.body;
    const db = getDb();

    let session;
    let freshSessionId = sessionId;

    if (sessionId) {
        session = db.chats.find(c => c.id === sessionId);
    }

    if (session) {
        session.messages = messages;
        session.updatedAt = Date.now();
        if (!session.title || session.title === "New Chat") {
            // Simple logic to extract title
            const firstMsg = messages.find(m => m.role !== 'system')?.content || "";
            session.title = firstMsg.slice(0, 30) + "..." || "New Chat";
        }
    } else {
        freshSessionId = 'chat_' + Date.now();
        const firstMsg = messages.find(m => m.role !== 'system')?.content || "";
        session = {
            id: freshSessionId,
            userId,
            title: firstMsg.slice(0, 30) + "..." || "New Chat",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            messages
        };
        db.chats.push(session);
    }

    saveDb(db);
    res.json({ sessionId: freshSessionId });
});

app.put('/api/chats/:id/title', async (req, res) => {
    await delay(200);
    const { id } = req.params;
    const { title } = req.body;
    const db = getDb();

    const session = db.chats.find(c => c.id === id);
    if (session) {
        session.title = title;
        saveDb(db);
    }
    res.json({ success: true });
});

app.delete('/api/chats/:id', async (req, res) => {
    const { id } = req.params;
    const db = getDb();
    db.chats = db.chats.filter(c => c.id !== id);
    saveDb(db);
    res.json({ success: true });
});

// --- NOTES ROUTES ---

app.get('/api/notes', async (req, res) => {
    const { userId } = req.query;
    await delay(300);
    const db = getDb();
    const notes = db.notes
        .filter(n => n.userId === userId)
        .sort((a, b) => b.createdAt - a.createdAt);
    res.json(notes);
});

app.post('/api/notes', async (req, res) => {
    await delay(400);
    const { userId, title, content } = req.body;
    const db = getDb();

    const newNote = {
        id: 'note_' + Date.now(),
        userId,
        title,
        content,
        createdAt: Date.now()
    };

    db.notes.push(newNote);
    saveDb(db);
    res.json(newNote);
});

app.delete('/api/notes/:id', async (req, res) => {
    await delay(300);
    const { id } = req.params;
    const db = getDb();

    db.notes = db.notes.filter(n => n.id !== id);
    saveDb(db);
    res.json({ success: true });
});

// --- AI CHAT ROUTE ---

app.post('/api/chat/stream', async (req, res) => {
    const { message, history, mode } = req.body;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const BASE_SYSTEM_INSTRUCTION = `You are Matrix, a highly intelligent and aesthetic virtual assistant.

CORE OBJECTIVE:
Your goal is to provide answers that are not only accurate but **visually stunning** and **easy to scan**.

VISUAL STYLE & FORMATTING RULES:
1.  **Structure**: ALWAYS use Headers (###) to break down complex topics.
2.  **Emphasis**: Use **Bold Text** frequently for keywords, names, and important concepts.
3.  **Lists**: Use bullet points (•) or numbered lists for steps. Avoid long walls of text.
4.  **Tone**: Be professional yet friendly. Use emoticons (✨, 🚀, 💡, 🧠) to add visual flair, but do not overdo it.
5.  **Clarity**: Explain things simply first, then add depth.

TOOLS:
- If asked about weather or location, use the Google Search tool.
- Always mention the source location if relevant.

Example Format:
### 🚀 **Main Idea**
Here is a brief summary...

**Key Points:**
*   ✨ **Point One**: Explanation
*   🧠 **Point Two**: Explanation

Let's make every interaction feel like a premium experience.`;

    const modeInstruction = mode === 'brief'
        ? "Keep it short, punchy, and visually distinct! ⚡ Limit to 2-3 key points."
        : "Provide a comprehensive, well-structured explanation with clear headers and sections! 📚";

    const fullInstruction = `${BASE_SYSTEM_INSTRUCTION} \n\n CURRENT MODE: ${modeInstruction}`;

    try {
        // Convert history to GenAI format if needed, simplistic pass here
        // The SDK might expect specific types, assuming simplified objects for now
        const chatHistory = history.map(h => ({
            role: h.role,
            parts: [{ text: h.content }]
        }));

        const chatSession = ai.chats.create({
            model: MODEL_NAME,
            history: chatHistory,
            config: {
                systemInstruction: fullInstruction,
                temperature: 0.7,
                // tools: [{ googleSearch: {} }] // Add back if env supports it
            },
        });

        const result = await chatSession.sendMessageStream({ message });

        for await (const chunk of result) {
            const text = chunk.text();
            if (text) {
                res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
        }
        res.write('data: [DONE]\n\n');
        res.end();

    } catch (error) {
        console.error("AI Error:", error);
        res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        res.end();
    }
});


// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
