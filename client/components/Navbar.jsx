import React from 'react';

const Navbar = ({ user, currentView, onNavigate, onLogout, theme, onToggleTheme }) => {
    return (
        <nav className="fixed top-0 w-full z-50 glass-panel border-x-0 border-t-0 border-b border-gray-200 dark:border-white/10 bg-white/80 dark:bg-[#000000]/90 backdrop-blur-xl transition-all duration-300">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

                {/* Logo */}
                {/* Hidden on Landing Page because Landing Page has its own centered logo */}
                {currentView !== 'landing' ? (
                    <div
                        onClick={() => onNavigate('landing')}
                        className="flex items-center gap-3 cursor-pointer group"
                    >
                        {/* Icon - Brighter Monochrome Gradient */}
                        <i className="fa-solid fa-robot text-2xl bg-gradient-to-tr from-white to-gray-200 bg-clip-text text-transparent animate-robot-float drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]"></i>

                        <span className="text-xl font-display font-bold tracking-widest text-gray-900 dark:text-white group-hover:text-gray-300 transition-colors drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">MATRIX</span>
                    </div>
                ) : (
                    <div className="w-10"></div> /* Spacer to keep layout balanced if needed */
                )}

                {/* Desktop Links */}
                <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-600 dark:text-gray-400">
                    {/* Only show Home link if NOT on landing page */}
                    {currentView !== 'landing' && (
                        <button
                            onClick={() => onNavigate('landing')}
                            className={`hover:text-black dark:hover:text-white transition-colors`}
                        >
                            Home
                        </button>
                    )}

                    {user && (
                        <>
                            <button
                                onClick={() => onNavigate('chat')}
                                className={`hover:text-black dark:hover:text-white transition-colors ${currentView === 'chat' ? 'text-black dark:text-white font-bold' : ''}`}
                            >
                                Assistant
                            </button>
                            <button
                                onClick={() => onNavigate('notes')}
                                className={`hover:text-black dark:hover:text-white transition-colors ${currentView === 'notes' ? 'text-black dark:text-white font-bold' : ''}`}
                            >
                                Notes
                            </button>
                        </>
                    )}

                    {user?.role === 'admin' && (
                        <button
                            onClick={() => onNavigate('admin')}
                            className={`hover:text-black dark:hover:text-white transition-colors ${currentView === 'admin' ? 'text-black dark:text-white font-bold' : ''}`}
                        >
                            Admin Dashboard
                        </button>
                    )}
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-4">

                    {/* Theme Toggle - Hide on Landing Page to maintain immersion */}
                    {currentView !== 'landing' && (
                        <button
                            onClick={onToggleTheme}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                            title="Toggle Theme"
                        >
                            {theme === 'dark' ? <i className="fa-solid fa-sun"></i> : <i className="fa-solid fa-moon"></i>}
                        </button>
                    )}

                    {user ? (
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => onNavigate('profile')}
                                className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors"
                            >
                                <div className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 border border-gray-200 dark:border-white/20 flex items-center justify-center text-gray-900 dark:text-white">
                                    <i className="fa-solid fa-user"></i>
                                </div>
                                <span className="hidden md:inline">{user.name}</span>
                            </button>
                            <button
                                onClick={onLogout}
                                className="text-xs border border-gray-300 dark:border-white/20 text-gray-700 dark:text-white px-3 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => onNavigate('auth')}
                            className="px-5 py-2 rounded-full bg-black dark:bg-white text-white dark:text-black font-semibold text-sm hover:opacity-80 transition-opacity"
                        >
                            Sign In
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
