import React, { useState, useContext, useEffect, useRef } from 'react';
import { UserContext } from '../../context/UserContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, TrendingUp, X, Sparkles } from 'lucide-react';
import axios from 'axios';

const SmartInvestModal = ({ onClose }) => {
    const { user, refreshUser } = useContext(UserContext);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [messages, setMessages] = useState([]);
    const messagesEndRef = useRef(null);

    // Scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Initial Greeting / Risk Assessment Trigger
    useEffect(() => {
        const initChat = async () => {
            if (!user.smart_saving?.enabled) return;

            // If Risk is Unknown, trigger the AI to ask about it
            if (user.smart_saving?.risk_tolerance === 'Unknown') {
                setIsTyping(true);
                // We send a hidden system message to prompt the AI
                try {
                    const res = await axios.post('http://localhost:5001/api/chat/message', {
                        userId: user.auth_id,
                        message: "System: Smart Saving is enabled but Risk Profile is Unknown. Please ask the user for their risk tolerance."
                    });
                    setMessages([{ role: 'ai', content: res.data.ai_message }]);
                } catch (err) {
                    console.error("Init Error:", err);
                    setMessages([{ role: 'ai', content: "I'm having trouble connecting to the market. Try again later." }]);
                } finally {
                    setIsTyping(false);
                }
            } else {
                // Greeting for returning user
                setMessages([{ role: 'ai', content: `Welcome back! Your risk profile is set to **${user.smart_saving.risk_tolerance}**. How can I help you invest today?` }]);
            }
        };

        if (messages.length === 0) {
            initChat();
        }
    }, [user, messages.length]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const textToSend = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: textToSend }]);
        setIsTyping(true);

        try {
            const res = await axios.post('http://localhost:5001/api/chat/message', {
                userId: user.auth_id,
                message: textToSend
            });

            setMessages(prev => [...prev, { role: 'ai', content: res.data.ai_message }]);
            refreshUser(); // Sync state (e.g. if risk profile updated)
        } catch (err) {
            console.error("Chat Error:", err);
            setMessages(prev => [...prev, { role: 'ai', content: "Connection error. Please try again." }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-gray-900 border border-white/10 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[600px]"
            >
                {/* Header */}
                <div className="p-6 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-green-900/20 to-blue-900/20">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center border border-green-500/30">
                            <TrendingUp className="w-5 h-5 text-green-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Smart Advisor</h2>
                            <p className="text-xs text-green-400 font-medium flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> AI Powered Investment
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                                    ? 'bg-blue-600 text-white rounded-tr-none'
                                    : 'bg-gray-800 text-gray-200 rounded-tl-none border border-white/5'
                                }`}>
                                {msg.content}
                            </div>
                        </motion.div>
                    ))}

                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="bg-gray-800 p-4 rounded-2xl rounded-tl-none border border-white/5 flex gap-1">
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-white/5 bg-gray-900">
                    <form onSubmit={handleSend} className="relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask for advice or update preferences..."
                            className="w-full bg-gray-800 text-white rounded-xl px-4 py-4 pr-12 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-all placeholder-gray-500"
                            disabled={isTyping}
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isTyping}
                            className="absolute right-2 top-2 bottom-2 p-2 bg-green-600 rounded-lg text-white hover:bg-green-500 disabled:opacity-50 transition-colors flex items-center justify-center aspect-square"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

export default SmartInvestModal;
