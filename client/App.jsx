import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import ChatInterface from './components/ChatInterface';
import Navbar from './components/Navbar';
import Auth from './components/Auth';
import Profile from './components/Profile';
import AdminDashboard from './components/AdminDashboard';
import Notes from './components/Notes';
import { api } from './services/api';

const App = () => {
    const [view, setView] = useState('landing');
    const [user, setUser] = useState(null);
    const [theme, setTheme] = useState('dark');

    // State to remember the last active chat session
    const [activeSessionId, setActiveSessionId] = useState(null);

    // Check for session on load
    useEffect(() => {
        api.getCurrentUser().then(u => {
            setUser(u);
        });

        // Check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
            // Optional: Auto detect. For now we default to dark as per state
        }
    }, []);

    const handleLoginSuccess = (user) => {
        setUser(user);
        setView('chat');
    };

    const handleLogout = async () => {
        await api.logout();
        setUser(null);
        setActiveSessionId(null);
        setView('landing');
    };

    const navigate = (newView) => {
        if ((newView === 'chat' || newView === 'notes') && !user) {
            setView('auth');
            return;
        }
        if (newView === 'admin' && user?.role !== 'admin') {
            return;
        }
        setView(newView);
    };

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    return (
        <div className={theme}>
            <div className="min-h-screen transition-colors duration-300 bg-ingres-lightBg dark:bg-ingres-dark text-gray-900 dark:text-white font-sans relative overflow-hidden">

                {/* GLOBAL ANIMATED BACKGROUND BLOBS (Monochrome) */}
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white/5 rounded-full blur-[120px] animate-blob dark:opacity-100 opacity-50"></div>
                    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-gray-500/5 rounded-full blur-[120px] animate-blob animation-delay-2000 dark:opacity-100 opacity-50"></div>
                </div>

                <div className="relative z-10">
                    <Navbar
                        user={user}
                        currentView={view}
                        onNavigate={navigate}
                        onLogout={handleLogout}
                        theme={theme}
                        onToggleTheme={toggleTheme}
                    />

                    {view === 'landing' && (
                        <LandingPage onStart={() => navigate('chat')} />
                    )}

                    {view === 'auth' && (
                        <Auth onLoginSuccess={handleLoginSuccess} />
                    )}

                    {view === 'chat' && user && (
                        <ChatInterface
                            user={user}
                            initialSessionId={activeSessionId}
                            onSessionChange={(id) => setActiveSessionId(id)}
                        />
                    )}

                    {view === 'notes' && user && (
                        <Notes user={user} />
                    )}

                    {view === 'profile' && user && (
                        <Profile user={user} onUpdate={(u) => setUser(u)} />
                    )}

                    {view === 'admin' && user && user.role === 'admin' && (
                        <AdminDashboard />
                    )}
                </div>
            </div>
        </div>
    );
};

export default App;
