import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

const Notes = ({ user }) => {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newContent, setNewContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        loadNotes();
    }, [user.id]);

    const loadNotes = async () => {
        setLoading(true);
        const data = await api.getNotes(user.id);
        setNotes(data);
        setLoading(false);
    };

    const handleSave = async () => {
        if (!newTitle.trim() || !newContent.trim()) return;
        setIsSaving(true);
        await api.createNote(user.id, newTitle, newContent);
        setNewTitle('');
        setNewContent('');
        setShowAddModal(false);
        setIsSaving(false);
        loadNotes();
    };

    const handleDelete = async (e, noteId) => {
        e.stopPropagation();
        if (window.confirm("Delete this note?")) {
            await api.deleteNote(user.id, noteId);
            loadNotes();
        }
    };

    return (
        <div className="min-h-screen pt-28 px-6 max-w-7xl mx-auto pb-12 font-sans relative z-0">

            {/* Background Ambience - Gray */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white rounded-full blur-[150px] opacity-5 dark:opacity-5 mix-blend-overlay animate-blob"></div>
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6 animate-fade-in">
                <div>
                    <h1 className="text-5xl font-display font-bold mb-3 text-gray-900 dark:text-white tracking-tight">
                        My Notes
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 text-lg">
                        Capture your thoughts and ideas securely.
                    </p>
                </div>

                <button
                    onClick={() => setShowAddModal(true)}
                    className="group relative px-6 py-3 bg-black dark:bg-white text-white dark:text-black font-semibold rounded-xl shadow-lg hover:shadow-xl hover:shadow-white/10 transition-all hover:-translate-y-1 active:translate-y-0 overflow-hidden"
                >
                    <div className="flex items-center gap-2 relative z-10">
                        <i className="fa-solid fa-plus text-sm"></i>
                        <span>Create Note</span>
                    </div>
                </button>
            </div>

            {/* Loading State */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-32 animate-pulse">
                    <i className="fa-solid fa-circle-notch fa-spin text-3xl text-gray-500 mb-4"></i>
                    <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">Loading Notes...</p>
                </div>
            ) : (
                <>
                    {/* Grid Layout */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {notes.map((note, index) => (
                            <div
                                key={note.id}
                                className="group relative glass-panel bg-white/60 dark:bg-zinc-900/50 p-6 rounded-2xl flex flex-col h-72 hover:-translate-y-2 hover:shadow-2xl hover:shadow-black/5 dark:hover:shadow-white/5 transition-all duration-300 animate-slide-up border border-gray-200 dark:border-white/10"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                {/* Decoration Stripe - Monochrome */}
                                <div className="absolute top-0 left-0 w-full h-1 bg-white opacity-0 group-hover:opacity-50 transition-opacity rounded-t-2xl"></div>

                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-display font-bold truncate pr-4 text-gray-900 dark:text-white group-hover:text-gray-300 transition-colors">
                                        {note.title}
                                    </h3>
                                    <button
                                        onClick={(e) => handleDelete(e, note.id)}
                                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 hover:text-white text-gray-400 transition-colors opacity-0 group-hover:opacity-100"
                                        title="Delete Note"
                                    >
                                        <i className="fa-solid fa-trash text-sm"></i>
                                    </button>
                                </div>

                                <div className="flex-1 overflow-hidden relative">
                                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap text-sm font-medium">
                                        {note.content}
                                    </p>
                                    <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-white dark:from-[#111113] to-transparent pointer-events-none"></div>
                                </div>

                                <div className="pt-4 mt-auto border-t border-gray-200 dark:border-white/5 flex justify-between items-center text-xs font-semibold text-gray-400">
                                    <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                                    <span className="group-hover:translate-x-1 transition-transform text-white flex items-center gap-1 cursor-pointer">
                                        Read <i className="fa-solid fa-arrow-right text-[10px]"></i>
                                    </span>
                                </div>
                            </div>
                        ))}

                        {/* Empty State */}
                        {notes.length === 0 && (
                            <div className="col-span-full py-24 flex flex-col items-center text-center glass-panel bg-white/40 dark:bg-white/5 border-dashed border-2 border-gray-300 dark:border-white/10 rounded-3xl animate-fade-in">
                                <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-6">
                                    <i className="fa-solid fa-pen-nib text-3xl text-gray-400 dark:text-white/30"></i>
                                </div>
                                <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">Your notebook is empty</h3>
                                <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-8 leading-relaxed">
                                    Start documenting your ideas, research, and conversations.
                                </p>
                                <button
                                    onClick={() => setShowAddModal(true)}
                                    className="px-6 py-2 rounded-full border border-gray-300 dark:border-white/30 text-gray-800 dark:text-white font-semibold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
                                >
                                    Create your first note
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Add Note Modal - Monochrome */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-gray-900/40 dark:bg-black/80 backdrop-blur-sm transition-opacity"
                        onClick={() => setShowAddModal(false)}
                    ></div>

                    <div className="relative w-full max-w-lg glass-panel bg-white dark:bg-[#111113] rounded-2xl shadow-2xl p-8 animate-slide-up border border-gray-200 dark:border-white/10">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-display font-bold flex items-center gap-3 text-gray-900 dark:text-white">
                                <i className="fa-solid fa-pen-to-square"></i>
                                New Note
                            </h2>
                            <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-black dark:hover:text-white transition-colors">
                                <i className="fa-solid fa-xmark text-xl"></i>
                            </button>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">Title</label>
                                <input
                                    type="text"
                                    value={newTitle}
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    placeholder="e.g., Project Ideas"
                                    className="w-full px-4 py-3 rounded-xl glass-input bg-gray-50 dark:bg-black/40 text-gray-900 dark:text-white focus:ring-1 focus:ring-white transition-all font-display font-bold text-lg placeholder-gray-500"
                                    autoFocus
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">Content</label>
                                <textarea
                                    value={newContent}
                                    onChange={(e) => setNewContent(e.target.value)}
                                    placeholder="Write your thoughts here..."
                                    className="w-full px-4 py-3 rounded-xl glass-input bg-gray-50 dark:bg-black/40 text-gray-900 dark:text-white focus:ring-1 focus:ring-white transition-all h-40 resize-none leading-relaxed placeholder-gray-500"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 font-semibold transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={!newTitle.trim() || !newContent.trim() || isSaving}
                                    className="flex-1 py-3 rounded-xl bg-black dark:bg-white text-white dark:text-black font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSaving ? 'Saving...' : 'Save Note'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Notes;
