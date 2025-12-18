import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';

const ChatInterface = ({ user, initialSessionId, onSessionChange }) => {
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [historyList, setHistoryList] = useState([]);
    const [currentSessionId, setCurrentSessionId] = useState(initialSessionId || null);
    const [mode, setMode] = useState('detailed');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [editingSessionId, setEditingSessionId] = useState(null);
    const [editTitleValue, setEditTitleValue] = useState('');

    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null);

    useEffect(() => {
        if (onSessionChange) {
            onSessionChange(currentSessionId);
        }
    }, [currentSessionId, onSessionChange]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
        }
    }, [inputValue]);

    const restoreSession = (session) => {
        setCurrentSessionId(session.id);
        const uiMessages = session.messages.map((m, i) => ({
            ...m,
            id: `hist_${session.id}_${i}`
        }));
        setMessages(uiMessages);
    };

    const initNewChat = () => {
        setCurrentSessionId(null);
        setMessages([{
            id: 'welcome',
            role: 'model',
            content: `Hello ${user.name}. I am Matrix. How may I assist you today?`
        }]);
    };

    useEffect(() => {
        let isMounted = true;
        const init = async () => {
            const chats = await api.getHistory(user.id);
            if (!isMounted) return;
            setHistoryList(chats);

            if (initialSessionId) {
                const savedSession = chats.find(c => c.id === initialSessionId);
                if (savedSession) {
                    restoreSession(savedSession);
                    return;
                }
            }

            if (messages.length === 0) {
                initNewChat();
            }
        };
        init();
        return () => { isMounted = false; };
    }, [user.id]);

    const loadSession = (session) => {
        restoreSession(session);
        setSidebarOpen(false);
    };

    const startNewChat = () => {
        initNewChat();
        setSidebarOpen(false);
    };

    const deleteSession = async (e, sessionId) => {
        e.stopPropagation();
        if (window.confirm("Delete this chat?")) {
            await api.deleteChatSession(user.id, sessionId);
            const chats = await api.getHistory(user.id);
            setHistoryList(chats);
            if (currentSessionId === sessionId) {
                startNewChat();
            }
        }
    };

    const startEditingTitle = (e, session) => {
        e.stopPropagation();
        setEditingSessionId(session.id);
        setEditTitleValue(session.title);
    };

    const saveTitle = async (sessionId) => {
        await api.updateChatTitle(user.id, sessionId, editTitleValue);
        const chats = await api.getHistory(user.id);
        setHistoryList(chats);
        setEditingSessionId(null);
    };

    const getFriendlyErrorMessage = (error) => {
        const msg = error?.message || JSON.stringify(error) || '';
        if (!navigator.onLine) return "Unable to connect. Please check your internet connection.";
        return "I encountered an unexpected issue. Please try asking differently.";
    };

    const handleSend = async () => {
        if (!inputValue.trim() || isLoading) return;

        if (!api.checkRateLimit(user.id)) {
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'model',
                content: "⚠️ Rate limit exceeded (20 requests/hour). Please wait for the limit to reset.",
                isError: true
            }]);
            return;
        }

        const userMsgText = inputValue.trim();
        setInputValue('');
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
        setIsLoading(true);

        const userMsg = {
            id: Date.now().toString(),
            role: 'user',
            content: userMsgText
        };

        // Optimistic Update
        const updatedMessages = [...messages, userMsg];
        setMessages(updatedMessages);

        const modelMsgId = (Date.now() + 1).toString();
        const modelMsg = {
            id: modelMsgId,
            role: 'model',
            content: '',
            isStreaming: true
        };

        setMessages(prev => [...prev, modelMsg]);

        try {
            api.incrementRateLimit(user.id);

            // Filter history for context (exclude welcome message, error messages)
            const contextHistory = messages
                .filter(m => m.id !== 'welcome' && !m.isError)
                .map(m => ({ role: m.role, content: m.content }));

            const stream = api.sendMessageStream(userMsgText, mode, contextHistory);

            let fullText = '';

            for await (const chunk of stream) {
                const chunkText = chunk.text || '';
                fullText += chunkText;
                setMessages(prev => prev.map(msg =>
                    msg.id === modelMsgId ? { ...msg, content: fullText } : msg
                ));
            }

            // Save Session
            const finalMsgList = [...updatedMessages];
            // We don't save the 'welcome' message usually, but here we save the conversation.
            // Let's filter out welcome for storage if desired, but keeping it simple.
            // Re-construct the session messages to save to backend (excluding streaming states)
            const messagesToSave = finalMsgList
                .filter(m => m.id !== 'welcome' && !m.isError)
                .map(m => ({ role: m.role, content: m.content }));

            messagesToSave.push({ role: 'model', content: fullText });

            if (messagesToSave.length > 0) {
                const newSessionId = await api.saveChatSession(user.id, messagesToSave, currentSessionId || undefined);
                setCurrentSessionId(newSessionId);
                const chats = await api.getHistory(user.id);
                setHistoryList(chats);
            }

            setMessages(prev => prev.map(msg =>
                msg.id === modelMsgId ? { ...msg, isStreaming: false } : msg
            ));

        } catch (error) {
            console.error("Error sending message:", error);
            const friendlyError = getFriendlyErrorMessage(error);
            setMessages(prev => prev.map(msg =>
                msg.id === modelMsgId ? { ...msg, content: friendlyError, isStreaming: false, isError: true } : msg
            ));
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex h-screen w-full font-sans relative overflow-hidden pt-16 bg-ingres-lightBg dark:bg-black transition-colors duration-300">

            {/* Monochrome Ambient Background */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white rounded-full mix-blend-overlay filter blur-[150px] opacity-5 dark:opacity-5 pointer-events-none animate-blob"></div>

            {/* Sidebar Toggle */}
            <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden absolute top-20 left-4 z-30 p-2 bg-white dark:bg-zinc-800 rounded-lg border border-gray-200 dark:border-white/10 text-gray-800 dark:text-white shadow-lg"
            >
                <i className="fa-solid fa-bars"></i>
            </button>

            {/* Sidebar - Monochrome */}
            <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:relative w-72 h-full glass-panel border-r border-gray-200 dark:border-white/5 z-20 transition-transform duration-300 flex flex-col bg-white/95 dark:bg-black/95 md:bg-transparent backdrop-blur-xl`}>
                <div className="p-5">
                    <button
                        onClick={startNewChat}
                        className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl bg-black dark:bg-white text-white dark:text-black font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                    >
                        <i className="fa-solid fa-plus"></i>
                        <span className="font-display tracking-wide">New Chat</span>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
                    <div className="px-3 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 font-display">Chat History</div>

                    {historyList.map(session => (
                        <div
                            key={session.id}
                            onClick={() => loadSession(session)}
                            className={`group flex items-center justify-between p-3 rounded-xl text-sm cursor-pointer border transition-all duration-200 ${currentSessionId === session.id
                                    ? 'bg-gray-100 dark:bg-white/10 border-gray-200 dark:border-white/10 text-black dark:text-white shadow-sm font-medium'
                                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-black dark:hover:text-white'
                                }`}
                        >
                            {editingSessionId === session.id ? (
                                <div className="flex-1 flex items-center gap-2" onClick={e => e.stopPropagation()}>
                                    <input
                                        type="text"
                                        value={editTitleValue}
                                        onChange={(e) => setEditTitleValue(e.target.value)}
                                        onKeyDown={(e) => { if (e.key === 'Enter') saveTitle(session.id); }}
                                        className="w-full bg-transparent border-b border-gray-500 focus:outline-none text-xs text-black dark:text-white"
                                        autoFocus
                                    />
                                    <button onClick={() => saveTitle(session.id)} className="text-green-500 text-xs"><i className="fa-solid fa-check"></i></button>
                                </div>
                            ) : (
                                <>
                                    <div className="truncate flex-1 pr-2 flex items-center gap-2">
                                        <i className="fa-regular fa-message text-xs opacity-50"></i>
                                        <span>{session.title}</span>
                                    </div>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={(e) => startEditingTitle(e, session)}
                                            className="p-1.5 text-gray-400 hover:text-white hover:bg-black/20 rounded-md transition-colors"
                                        >
                                            <i className="fa-solid fa-pen text-[10px]"></i>
                                        </button>
                                        <button
                                            onClick={(e) => deleteSession(e, session.id)}
                                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-black/20 rounded-md transition-colors"
                                        >
                                            <i className="fa-solid fa-trash text-[10px]"></i>
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-black/20">
                    <div className="flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1.5">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            Matrix Online
                        </span>
                        <span>v2.5</span>
                    </div>
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col relative z-10 w-full">

                {/* Mode Toggles */}
                <div className="absolute top-4 right-4 z-20 flex bg-white/50 dark:bg-white/5 rounded-full p-1 border border-gray-200 dark:border-white/10 backdrop-blur-md shadow-sm">
                    <button
                        onClick={() => setMode('brief')}
                        className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all ${mode === 'brief' ? 'bg-black text-white dark:bg-white dark:text-black shadow-md' : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white'}`}
                    >
                        Brief
                    </button>
                    <button
                        onClick={() => setMode('detailed')}
                        className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all ${mode === 'detailed' ? 'bg-black text-white dark:bg-white dark:text-black shadow-md' : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white'}`}
                    >
                        Detailed
                    </button>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto px-4 py-6 md:p-8 space-y-8 scroll-smooth">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex w-full gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            {/* Avatar for Model */}
                            {msg.role === 'model' && (
                                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-lg mt-1 border border-white/10 ${msg.isError
                                        ? 'bg-red-900/50 text-red-500'
                                        : 'bg-zinc-900 text-white'
                                    }`}>
                                    {msg.isError ? (
                                        <i className="fa-solid fa-triangle-exclamation text-[10px]"></i>
                                    ) : (
                                        <i className="fa-solid fa-robot text-[10px]"></i>
                                    )}
                                </div>
                            )}

                            <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[85%] md:max-w-[70%]`}>

                                <span className="text-[10px] text-gray-400 mb-1 px-1 uppercase tracking-wider font-bold">
                                    {msg.role === 'user' ? 'You' : 'Matrix'}
                                </span>

                                <div className={`relative px-6 py-4 rounded-2xl shadow-sm ${msg.role === 'user'
                                        ? 'bg-white text-black rounded-tr-sm border border-gray-200'
                                        : msg.isError
                                            ? 'bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-200 rounded-tl-sm'
                                            : 'bg-zinc-900/80 backdrop-blur-md text-gray-200 rounded-tl-sm border border-white/10'
                                    }`}>

                                    {msg.role === 'model' && msg.content === '' && msg.isStreaming ? (
                                        <div className="flex gap-1.5 h-6 items-center">
                                            <div className="w-1.5 h-1.5 bg-white rounded-full typing-dot"></div>
                                            <div className="w-1.5 h-1.5 bg-white rounded-full typing-dot"></div>
                                            <div className="w-1.5 h-1.5 bg-white rounded-full typing-dot"></div>
                                        </div>
                                    ) : (
                                        <div className="whitespace-pre-wrap leading-7 text-[15px] font-sans">
                                            {msg.content}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Avatar for User */}
                            {msg.role === 'user' && (
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-lg mt-1 border border-gray-300">
                                    <i className="fa-solid fa-user text-[10px] text-black"></i>
                                </div>
                            )}
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 md:p-6 w-full max-w-5xl mx-auto">
                    <div className="relative group">
                        {/* Minimalist Border Glow */}
                        <div className="absolute -inset-[1px] bg-gradient-to-r from-gray-500 via-white to-gray-500 rounded-2xl opacity-10 group-hover:opacity-30 blur transition duration-500"></div>

                        <div className="relative flex items-end p-2 rounded-2xl bg-white dark:bg-[#09090b] shadow-2xl transition-all border border-gray-200 dark:border-white/10">
                            <button className="p-3 text-gray-400 hover:text-black dark:hover:text-white transition-colors">
                                <i className="fa-solid fa-paperclip"></i>
                            </button>

                            <textarea
                                ref={textareaRef}
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={`Ask Matrix something...`}
                                className="w-full bg-transparent text-gray-900 dark:text-white placeholder-gray-400 text-[15px] p-3 resize-none focus:outline-none max-h-40 min-h-[48px]"
                                rows={1}
                                disabled={isLoading}
                            />

                            <button
                                onClick={handleSend}
                                disabled={!inputValue.trim() || isLoading}
                                className="p-3 rounded-xl bg-black dark:bg-white text-white dark:text-black hover:scale-105 disabled:opacity-30 disabled:scale-100 disabled:cursor-not-allowed transition-all shadow-md"
                            >
                                {isLoading ? (
                                    <i className="fa-solid fa-circle-notch fa-spin"></i>
                                ) : (
                                    <i className="fa-solid fa-arrow-up"></i>
                                )}
                            </button>
                        </div>
                    </div>
                    <div className="text-center mt-3 flex justify-center gap-4 text-[10px] text-gray-400 uppercase tracking-widest font-semibold">
                        <span><i className="fa-solid fa-bolt text-white"></i> Fast Model</span>
                        <span><i className="fa-solid fa-shield-halved text-white"></i> Encrypted</span>
                        <span>Rate: {20}/hr</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatInterface;
