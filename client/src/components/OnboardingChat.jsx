import React, { useState, useContext, useEffect, useRef } from 'react';
import { UserContext } from '../context/UserContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, Brain } from 'lucide-react';
import axios from 'axios';

const OnboardingChat = () => {
    const { loginByAuthId } = useContext(UserContext);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([]);
    const [profileData, setProfileData] = useState({}); // The "Universal Bucket"
    const [isTyping, setIsTyping] = useState(false);
    const [showStarter, setShowStarter] = useState(true);
    const messagesEndRef = useRef(null);

    // Generate a random ID for this session if not logged in
    const [userId] = useState(() => localStorage.getItem('finwise_uid') || `user_${Math.random().toString(36).substr(2, 9)}`);

    useEffect(() => {
        localStorage.setItem('finwise_uid', userId);
    }, [userId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleStarterClick = () => {
        setShowStarter(false);
        // Initial AI message trigger
        setMessages([{ type: 'bot', text: "Hi! I'm ready to learn. Tell me a bit about your life and how you handle money right now." }]);
    };

    const handleSend = async (e) => {
        if (e) e.preventDefault();
        if (!input.trim()) return;

        if (showStarter) setShowStarter(false);

        const textToSend = input;
        setMessages(prev => [...prev, { type: 'user', text: textToSend }]);
        setInput('');
        setIsTyping(true);

        try {
            const res = await axios.post('http://localhost:5001/api/onboarding/message', {
                userId: userId,
                message: textToSend
            });

            const { ai_message, extracted_data, is_complete } = res.data;

            // Update local profile data with new chips
            if (extracted_data && Object.keys(extracted_data).length > 0) {
                setProfileData(prev => ({ ...prev, ...extracted_data }));
            }

            setIsTyping(false);
            setMessages(prev => [...prev, { type: 'bot', text: ai_message }]);

            if (is_complete) {
                setMessages(prev => [...prev, { type: 'bot', text: "Profile Complete! Launching Dashboard..." }]);
                setTimeout(() => {
                    loginByAuthId(userId);
                }, 2000);
            }

        } catch (err) {
            console.error("Error in onboarding chat:", err);
            setIsTyping(false);
            setMessages(prev => [...prev, { type: 'bot', text: "My brain is offline. Check the server?" }]);
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
            {/* Background Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[100px] animate-float"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[100px] animate-float" style={{ animationDelay: '2s' }}></div>

            <div className="w-full max-w-2xl glass-card rounded-3xl h-[85vh] flex flex-col relative z-10 shadow-2xl border border-white/10">

                {/* Header & Memory Chips */}
                <div className="p-6 border-b border-white/5 bg-gray-900/50 backdrop-blur-xl rounded-t-3xl z-20">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <Brain className="text-white w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">FinWise Memory</h2>
                            <p className="text-xs text-blue-400 font-medium tracking-wider uppercase">Building Profile...</p>
                        </div>
                    </div>

                    {/* The Chips Area */}
                    <div className="flex flex-wrap gap-2 min-h-[40px]">
                        <AnimatePresence>
                            {Object.entries(profileData).map(([key, value]) => (
                                <motion.div
                                    key={key}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full flex items-center gap-2"
                                >
                                    <span className="text-xs text-blue-300 uppercase font-bold">{key.replace(/_/g, ' ')}:</span>
                                    <span className="text-sm text-white">{value.toString()}</span>
                                </motion.div>
                            ))}
                            {Object.keys(profileData).length === 0 && (
                                <span className="text-gray-500 text-sm italic">No data mined yet...</span>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar relative">

                    {/* Starter View */}
                    <AnimatePresence>
                        {showStarter && messages.length === 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-0"
                            >
                                <h1 className="text-4xl font-bold text-white mb-2">Hello.</h1>
                                <p className="text-gray-400 mb-8 max-w-md">I'm ready to learn. Tell me a bit about your life and how you handle money right now.</p>
                                <button onClick={handleStarterClick} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20">
                                    Start Chatting
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Messages */}
                    {messages.map((msg, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] p-4 rounded-2xl ${msg.type === 'user'
                                    ? 'bg-blue-600 text-white rounded-tr-none shadow-lg shadow-blue-600/20'
                                    : 'bg-gray-800 text-gray-200 rounded-tl-none border border-white/5'
                                    }`}
                            >
                                {msg.text}
                            </div>
                        </motion.div>
                    ))}

                    {isTyping && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                            <div className="bg-gray-800 p-4 rounded-2xl rounded-tl-none border border-white/5 flex gap-1">
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                            </div>
                        </motion.div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <form onSubmit={handleSend} className="p-4 border-t border-white/5 bg-gray-900/50 backdrop-blur-md rounded-b-3xl">
                    <div className="flex gap-2 relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your answer..."
                            className="flex-1 bg-gray-800 text-white rounded-xl px-4 py-4 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder-gray-500"
                            autoFocus
                            disabled={isTyping}
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isTyping}
                            className="absolute right-2 top-2 bottom-2 p-2 bg-blue-600 rounded-lg text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/20 aspect-square flex items-center justify-center"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default OnboardingChat;
