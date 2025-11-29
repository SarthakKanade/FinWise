import React, { useState, useContext } from 'react';
import { Send, Mic } from 'lucide-react';
import { UserContext } from '../context/UserContext';
import { motion, AnimatePresence } from 'framer-motion';

const SmartInput = () => {
    const [text, setText] = useState('');
    const { processInput } = useContext(UserContext);
    const [isListening, setIsListening] = useState(false);
    const [isSending, setIsSending] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setIsSending(true);
        await processInput(text);
        setText('');
        setIsSending(false);
    };

    const startListening = () => {
        if ('webkitSpeechRecognition' in window) {
            const recognition = new window.webkitSpeechRecognition();
            recognition.continuous = false;
            recognition.lang = 'en-US';

            recognition.onstart = () => setIsListening(true);
            recognition.onend = () => setIsListening(false);

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setText(transcript);
            };

            recognition.start();
        } else {
            alert("Voice input not supported in this browser.");
        }
    };

    return (
        <div className="fixed bottom-0 left-0 w-full p-6 z-50">
            <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                className="max-w-xl mx-auto"
            >
                <form onSubmit={handleSubmit} className="relative flex items-center gap-3">
                    {/* Glass Background */}
                    <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl -z-10"></div>

                    <motion.button
                        type="button"
                        onClick={startListening}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`p-4 rounded-xl transition-all duration-300 ml-2 ${isListening ? 'bg-red-500/20 text-red-400 animate-pulse' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}
                    >
                        <Mic className={`w-6 h-6 ${isListening ? 'animate-bounce' : ''}`} />
                    </motion.button>

                    <input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Spent $15 on pizza..."
                        className="flex-1 bg-transparent text-white text-lg placeholder-gray-500 px-2 py-4 focus:outline-none font-medium"
                        disabled={isSending}
                    />

                    <motion.button
                        type="submit"
                        disabled={!text.trim() || isSending}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`p-4 rounded-xl mr-2 transition-all duration-300 ${text.trim()
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                                : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                            }`}
                    >
                        {isSending ? (
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
                            />
                        ) : (
                            <Send className="w-6 h-6" />
                        )}
                    </motion.button>
                </form>
            </motion.div>
        </div>
    );
};

export default SmartInput;
