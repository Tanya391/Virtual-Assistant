import React, { useState } from 'react';
import { api } from '../services/api';

const Auth = ({ onLoginSuccess }) => {
    const [mode, setMode] = useState('login');
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setIsLoading(true);

        try {
            if (mode === 'login') {
                const user = await api.login(formData.email, formData.password);
                onLoginSuccess(user);
            } else if (mode === 'register') {
                const user = await api.register(formData.name, formData.email, formData.password);
                onLoginSuccess(user);
            } else if (mode === 'forgot') {
                const msg = await api.forgotPassword(formData.email);
                setMessage(msg);
            }
        } catch (err) {
            setError(err.message || "An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center pt-16 relative overflow-hidden bg-ingres-lightBg dark:bg-black transition-colors duration-300">
            {/* Background Ambience */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white rounded-full blur-[150px] animate-blob mix-blend-overlay opacity-5 dark:opacity-5"></div>
            </div>

            <div className="w-full max-w-md p-8 glass-panel rounded-2xl relative z-10 animate-fade-in mx-4 shadow-2xl border border-white/10">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-display font-bold mb-2 text-gray-900 dark:text-white">
                        {mode === 'login' && 'Welcome Back'}
                        {mode === 'register' && 'Join Matrix'}
                        {mode === 'forgot' && 'Reset Password'}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                        {mode === 'login' && 'Enter your credentials to access your assistant.'}
                        {mode === 'register' && 'Create an account to start your journey.'}
                        {mode === 'forgot' && 'We will send you a recovery link.'}
                    </p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-600 dark:text-red-400 text-sm text-center">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mb-4 p-3 bg-green-500/10 border border-green-500/50 rounded-lg text-green-600 dark:text-green-400 text-sm text-center">
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'register' && (
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">Full Name</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-3 rounded-lg glass-input focus:ring-1 focus:ring-white transition-all"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">Email Address</label>
                        <input
                            type="email"
                            required
                            className="w-full px-4 py-3 rounded-lg glass-input focus:ring-1 focus:ring-white transition-all"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>

                    {mode !== 'forgot' && (
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">Password</label>
                            <input
                                type="password"
                                required
                                className="w-full px-4 py-3 rounded-lg glass-input focus:ring-1 focus:ring-white transition-all"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3 mt-4 bg-black dark:bg-white text-white dark:text-black font-bold rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 shadow-lg"
                    >
                        {isLoading ? <i className="fa-solid fa-spinner fa-spin"></i> :
                            (mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Link')
                        }
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400 flex flex-col gap-2">
                    {mode === 'login' && (
                        <>
                            <p>Don't have an account? <button onClick={() => setMode('register')} className="text-white font-semibold hover:underline">Sign Up</button></p>
                            <button onClick={() => setMode('forgot')} className="text-xs hover:text-black dark:hover:text-white">Forgot Password?</button>
                        </>
                    )}
                    {mode === 'register' && (
                        <p>Already have an account? <button onClick={() => setMode('login')} className="text-white font-semibold hover:underline">Sign In</button></p>
                    )}
                    {mode === 'forgot' && (
                        <button onClick={() => setMode('login')} className="text-white font-semibold hover:underline">Back to Login</button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Auth;
