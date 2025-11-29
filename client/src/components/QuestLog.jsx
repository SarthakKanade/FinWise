import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Skull, Loader, TrendingUp } from 'lucide-react';
import axios from 'axios';

const QuestLog = ({ transactions, userId }) => {
    // Polling Logic for Story Images
    const [localTransactions, setLocalTransactions] = useState(transactions);

    useEffect(() => {
        setLocalTransactions(transactions);
    }, [transactions]);

    useEffect(() => {
        // Poll every 5 seconds if there are pending stories
        const hasPending = localTransactions.some(t => t.story_pending && !t.story_image_url);

        if (!hasPending) return;

        const interval = setInterval(async () => {
            try {
                const res = await axios.get(`http://localhost:5001/api/user/${userId}`);
                if (res.data && res.data.transactions) {
                    setLocalTransactions(res.data.transactions);
                }
            } catch (err) {
                console.error("Polling error", err);
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [localTransactions, userId]);

    return (
        <div className="bg-gray-900/30 backdrop-blur-md border border-white/5 rounded-3xl p-6 mt-6">
            <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                <span>Quest Log</span>
                <span className="text-xs bg-gray-800 px-2 py-1 rounded-full text-gray-500">{localTransactions.length}</span>
            </h3>

            <div className="space-y-4">
                <AnimatePresence>
                    {localTransactions.slice().reverse().map((t, i) => (
                        <motion.div
                            key={t._id || i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-gray-800/40 rounded-2xl p-4 border border-white/5 relative overflow-hidden group"
                        >
                            <div className="flex justify-between items-start relative z-10">
                                <div className="flex gap-3">
                                    {/* Badge */}
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${t.transaction_type === 'income'
                                        ? 'bg-green-500/20 text-green-400'
                                        : t.isNeed
                                            ? 'bg-blue-500/20 text-blue-400'
                                            : 'bg-red-500/20 text-red-400'
                                        }`}>
                                        {t.transaction_type === 'income' ? <TrendingUp className="w-5 h-5" /> : (t.isNeed ? <Shield className="w-5 h-5" /> : <Skull className="w-5 h-5" />)}
                                    </div>

                                    <div>
                                        <h4 className="text-white font-bold">{t.desc || t.description}</h4>
                                        <p className="text-xs text-gray-400">{new Date(t.date).toLocaleDateString()} • {t.category}</p>
                                    </div>
                                </div>

                                <div className={`font-mono font-bold ${t.transaction_type === 'income'
                                    ? 'text-green-400'
                                    : t.isNeed ? 'text-gray-300' : 'text-red-400'
                                    }`}>
                                    {t.transaction_type === 'income' ? '+' : '-'}{t.amount}
                                </div>
                            </div>

                            {/* Story Image Area */}
                            {!t.isNeed && t.transaction_type !== 'income' && (
                                <div className="mt-3">
                                    {t.story_image_url ? (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="relative w-full h-32 rounded-xl overflow-hidden"
                                        >
                                            <img src={t.story_image_url} alt="Story" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                                                <p className="text-xs text-white/80 italic">"The cost of weakness..."</p>
                                            </div>
                                        </motion.div>
                                    ) : t.story_pending ? (
                                        <div className="w-full h-12 bg-gray-900/50 rounded-xl flex items-center justify-center gap-2 border border-dashed border-gray-700">
                                            <Loader className="w-4 h-4 text-purple-400 animate-spin" />
                                            <span className="text-xs text-purple-400">Artist is drawing your failure...</span>
                                        </div>
                                    ) : null}
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                {localTransactions.length === 0 && (
                    <div className="text-center py-8 text-gray-500 text-sm italic">
                        No quests undertaken yet.
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuestLog;
