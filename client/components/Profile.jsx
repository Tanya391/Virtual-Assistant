import React, { useState } from 'react';
import { api } from '../services/api';

const Profile = ({ user, onUpdate }) => {
    const [name, setName] = useState(user.name);
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        setMessage('');
        try {
            const updatedUser = await api.updateProfile(user.id, { name }, password || undefined);
            onUpdate(updatedUser);
            setMessage("Profile updated successfully.");
            setPassword('');
        } catch (e) {
            setMessage("Error: " + e.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen pt-24 px-6 max-w-4xl mx-auto animate-fade-in text-gray-800 dark:text-white">
            <h1 className="text-4xl font-display font-bold mb-8">Account Settings</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* User Card */}
                <div className="glass-panel p-6 rounded-2xl flex flex-col items-center text-center h-fit shadow-lg bg-white/60 dark:bg-zinc-900/50">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-gray-200 to-gray-400 dark:from-zinc-700 dark:to-zinc-800 mb-4 flex items-center justify-center text-3xl font-bold text-gray-700 dark:text-white border border-white/10">
                        {user.name.charAt(0)}
                    </div>
                    <h2 className="text-xl font-bold">{user.name}</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{user.email}</p>
                    <span className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/10 text-xs uppercase tracking-wider font-semibold">
                        {user.role}
                    </span>
                </div>

                {/* Edit Form */}
                <div className="md:col-span-2 glass-panel p-8 rounded-2xl shadow-lg bg-white/60 dark:bg-zinc-900/50">
                    <h3 className="text-xl font-bold mb-6 border-b border-gray-200 dark:border-white/10 pb-4">Edit Details</h3>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm text-gray-500 dark:text-gray-400 mb-2">Full Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg glass-input focus:ring-1 focus:ring-white"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-500 dark:text-gray-400 mb-2">New Password (Optional)</label>
                            <input
                                type="password"
                                placeholder="Leave blank to keep current"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg glass-input focus:ring-1 focus:ring-white"
                            />
                        </div>

                        {message && (
                            <div className={`p-3 rounded-lg text-sm ${message.includes('Error') ? 'bg-red-500/10 text-red-700 dark:text-red-300' : 'bg-green-500/10 text-green-700 dark:text-green-300'}`}>
                                {message}
                            </div>
                        )}

                        <div className="pt-4">
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black font-bold rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 shadow-md"
                            >
                                {isSaving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
