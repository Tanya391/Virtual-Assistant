
/**
 * BACKEND SIMULATION LAYER
 * In a real deployment, this code would reside in a Node.js/Express server connecting to MongoDB.
 * For this demo, we simulate the database and server logic using LocalStorage and Promises.
 */

// --- TYPES (Schema Definitions) ---

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  passwordHash: string; // Simulated hash
  createdAt: number;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Array<{ role: 'user' | 'model'; content: string }>;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: number;
}

export interface ApiError {
  message: string;
  status: number;
}

// --- CONSTANTS ---
const USERS_KEY = 'ingres_db_users';
const CHATS_KEY = 'ingres_db_chats';
const NOTES_KEY = 'ingres_db_notes';
const RATE_LIMIT_KEY = 'ingres_rate_limit';
const SESSION_KEY = 'ingres_session_user';
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 Hour

// --- MOCK DATABASE HELPERS ---

const db = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem(USERS_KEY) || '[]'),
  saveUsers: (users: User[]) => localStorage.setItem(USERS_KEY, JSON.stringify(users)),
  getChats: (): ChatSession[] => JSON.parse(localStorage.getItem(CHATS_KEY) || '[]'),
  saveChats: (chats: ChatSession[]) => localStorage.setItem(CHATS_KEY, JSON.stringify(chats)),
  getNotes: (): Note[] => JSON.parse(localStorage.getItem(NOTES_KEY) || '[]'),
  saveNotes: (notes: Note[]) => localStorage.setItem(NOTES_KEY, JSON.stringify(notes)),
};

// --- AUTHENTICATION CONTROLLER ---

export const backend = {
  // Check if user is currently logged in (Session check)
  getCurrentUser: async (): Promise<User | null> => {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  // Register a new user
  register: async (name: string, email: string, password: string): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    
    const users = db.getUsers();
    if (users.find(u => u.email === email)) {
      throw { message: "Email already exists", status: 400 };
    }

    const newUser: User = {
      id: 'user_' + Date.now(),
      name,
      email,
      role: email.includes('admin') ? 'admin' : 'user', // Simple rule for demo
      passwordHash: btoa(password), // MOCK HASHING - Do not use in production
      createdAt: Date.now()
    };

    users.push(newUser);
    db.saveUsers(users);
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
    return newUser;
  },

  // Login
  login: async (email: string, password: string): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const users = db.getUsers();
    
    // HARDCODED BACKDOOR FOR REQUESTED ADMIN CREDENTIALS
    // If the specific admin credentials are used but don't exist in DB, create and login automatically.
    if (email === 'admin@gmail.com' && password === '123') {
        let adminUser = users.find(u => u.email === 'admin@gmail.com');
        if (!adminUser) {
            adminUser = {
                id: 'admin_master_' + Date.now(),
                name: 'Admin',
                email: 'admin@gmail.com',
                role: 'admin',
                passwordHash: btoa('123'),
                createdAt: Date.now()
            };
            users.push(adminUser);
            db.saveUsers(users);
        }
        localStorage.setItem(SESSION_KEY, JSON.stringify(adminUser));
        return adminUser;
    }

    const user = users.find(u => u.email === email && u.passwordHash === btoa(password));
    
    if (!user) {
      throw { message: "Invalid credentials", status: 401 };
    }
    
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  // Logout
  logout: async () => {
    localStorage.removeItem(SESSION_KEY);
  },

  // Forgot Password (Simulated)
  forgotPassword: async (email: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const users = db.getUsers();
    const user = users.find(u => u.email === email);
    if (!user) throw { message: "User not found", status: 404 };
    
    // In real app: Send email. Here: Return a success message.
    return "Password reset link sent to your email.";
  },

  // Update Profile
  updateProfile: async (userId: string, data: Partial<User>, newPassword?: string): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = db.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    
    if (idx === -1) throw { message: "User not found", status: 404 };
    
    const updatedUser = { ...users[idx], ...data };
    if (newPassword) {
      updatedUser.passwordHash = btoa(newPassword);
    }

    users[idx] = updatedUser;
    db.saveUsers(users);
    localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
    return updatedUser;
  },

  // --- ADMIN CONTROLLER ---

  getAllUsers: async (): Promise<User[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const currentUser = await backend.getCurrentUser();
    if (currentUser?.role !== 'admin') throw { message: "Unauthorized", status: 403 };
    
    return db.getUsers();
  },

  deleteUser: async (targetUserId: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const currentUser = await backend.getCurrentUser();
    if (currentUser?.role !== 'admin') throw { message: "Unauthorized", status: 403 };
    if (currentUser.id === targetUserId) throw { message: "Cannot delete yourself", status: 400 };

    let users = db.getUsers();
    users = users.filter(u => u.id !== targetUserId);
    db.saveUsers(users);

    // Also delete their chats and notes
    let chats = db.getChats();
    chats = chats.filter(c => c.userId !== targetUserId);
    db.saveChats(chats);
    
    let notes = db.getNotes();
    notes = notes.filter(n => n.userId !== targetUserId);
    db.saveNotes(notes);
  },

  updateUserRole: async (targetUserId: string, newRole: 'admin' | 'user'): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const currentUser = await backend.getCurrentUser();
    if (currentUser?.role !== 'admin') throw { message: "Unauthorized", status: 403 };
    
    // Prevent removing own admin status to avoid locking oneself out
    if (currentUser.id === targetUserId && newRole !== 'admin') {
         throw { message: "Cannot remove your own admin status", status: 400 };
    }

    const users = db.getUsers();
    const idx = users.findIndex(u => u.id === targetUserId);
    if (idx === -1) throw { message: "User not found", status: 404 };

    users[idx].role = newRole;
    db.saveUsers(users);
  },

  // --- CHAT CONTROLLER ---

  checkRateLimit: (userId: string): boolean => {
    const now = Date.now();
    const records = JSON.parse(localStorage.getItem(RATE_LIMIT_KEY) || '{}');
    const userRecords = records[userId] || [];

    // Filter reqs within the last hour
    const recentReqs = userRecords.filter((timestamp: number) => now - timestamp < RATE_LIMIT_WINDOW);

    if (recentReqs.length >= RATE_LIMIT_MAX) {
      return false;
    }

    return true;
  },

  incrementRateLimit: (userId: string) => {
    const now = Date.now();
    const records = JSON.parse(localStorage.getItem(RATE_LIMIT_KEY) || '{}');
    const userRecords = records[userId] || [];
    
    userRecords.push(now);
    // Cleanup old records to save space
    const cleanRecords = userRecords.filter((t: number) => now - t < RATE_LIMIT_WINDOW);
    
    records[userId] = cleanRecords;
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(records));
  },

  // Get Chat History
  getHistory: async (userId: string): Promise<ChatSession[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const allChats = db.getChats();
    // Sort by recent
    return allChats.filter(c => c.userId === userId).sort((a, b) => b.updatedAt - a.updatedAt);
  },

  // Save/Update Chat Session
  saveChatSession: async (userId: string, messages: any[], sessionId?: string): Promise<string> => {
    const allChats = db.getChats();
    let session: ChatSession | undefined;

    if (sessionId) {
      session = allChats.find(c => c.id === sessionId);
    }

    if (session) {
      session.messages = messages;
      session.updatedAt = Date.now();
      // Only set title automatically if it's "New Chat" or generic
      if (!session.title || session.title === "New Chat") {
         session.title = messages[0]?.content?.slice(0, 30) + "..." || "New Chat";
      }
    } else {
      const newId = 'chat_' + Date.now();
      session = {
        id: newId,
        userId,
        title: messages[0]?.content?.slice(0, 30) + "..." || "New Chat",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages
      };
      allChats.push(session);
      sessionId = newId;
    }

    db.saveChats(allChats);
    return sessionId!;
  },

  // Rename Session
  updateChatTitle: async (userId: string, sessionId: string, newTitle: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const allChats = db.getChats();
    const session = allChats.find(c => c.id === sessionId && c.userId === userId);
    if (session) {
      session.title = newTitle;
      db.saveChats(allChats);
    }
  },

  deleteChatSession: async (userId: string, sessionId: string): Promise<void> => {
    let chats = db.getChats();
    // Only delete if it belongs to user
    chats = chats.filter(c => !(c.id === sessionId && c.userId === userId));
    db.saveChats(chats);
  },

  // --- NOTES CONTROLLER ---

  getNotes: async (userId: string): Promise<Note[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const allNotes = db.getNotes();
    return allNotes.filter(n => n.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
  },

  createNote: async (userId: string, title: string, content: string): Promise<Note> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const allNotes = db.getNotes();
    const newNote: Note = {
      id: 'note_' + Date.now(),
      userId,
      title,
      content,
      createdAt: Date.now()
    };
    allNotes.push(newNote);
    db.saveNotes(allNotes);
    return newNote;
  },

  deleteNote: async (userId: string, noteId: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    let allNotes = db.getNotes();
    allNotes = allNotes.filter(n => !(n.id === noteId && n.userId === userId));
    db.saveNotes(allNotes);
  }
};
