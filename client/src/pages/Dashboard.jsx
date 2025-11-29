import React, { useContext, useEffect, useState } from 'react';
import { UserContext } from '../context/UserContext';
import { motion, AnimatePresence } from 'framer-motion';
import FuelGaugeWidget from '../components/widgets/FuelGaugeWidget';
import TargetProgressWidget from '../components/widgets/TargetProgressWidget';
import DebtDestroyerWidget from '../components/widgets/DebtDestroyerWidget';
import HealthBarWidget from '../components/widgets/HealthBarWidget';
import PlanWidget from '../components/widgets/PlanWidget';
import WalletCarousel from '../components/widgets/WalletCarousel';
import SpendingTrendChart from '../components/charts/SpendingTrendChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import PlanProgressChart from '../components/charts/PlanProgressChart';
import ProfileView from '../components/ProfileView';
import OracleChat from '../components/OracleChat';
import QuestLog from '../components/QuestLog';
import { User, TrendingUp } from 'lucide-react';
import axios from 'axios'; // Ensure axios is imported
import SmartInvestModal from '../components/modals/SmartInvestModal';

const Dashboard = () => {
    const { user, refreshUser } = useContext(UserContext);
    const [uiMode, setUiMode] = useState('standard');
    const [showProfile, setShowProfile] = useState(false);
    const [showSmartInvestModal, setShowSmartInvestModal] = useState(false);

    useEffect(() => {
        if (user?.game_state?.ui_mode) {
            setUiMode(user.game_state.ui_mode);
        }
    }, [user]);

    const handleSmartInvestClick = async () => {
        // If not enabled, enable it first then open modal
        if (!user.smart_saving?.enabled) {
            try {
                await axios.post('http://localhost:5001/api/user/smart-saving', {
                    userId: user.auth_id,
                    enabled: true
                });
                refreshUser();
            } catch (error) {
                console.error("Failed to enable Smart Saving", error);
            }
        }
        setShowSmartInvestModal(true);
    };

    // The Funnel Logic: Select Archetype
    const renderArchetype = () => {
        const metricValue = user?.game_state?.metric_value || 0;

        switch (uiMode) {
            case 'survival':
                return <FuelGaugeWidget value={metricValue} />;
            case 'growth':
                return <TargetProgressWidget value={metricValue} />;
            case 'crisis':
                return <DebtDestroyerWidget value={metricValue} />;
            case 'standard':
            default:
                return <HealthBarWidget value={metricValue} />;
        }
    };

    if (!user) return <div className="text-white text-center mt-20">Loading Profile...</div>;

    return (
        <div className="min-h-screen bg-gray-950 p-4 md:p-8 font-sans text-white pb-24 relative">
            {/* Profile Overlay */}
            <AnimatePresence>
                {showProfile && (
                    <ProfileView userData={user} onClose={() => setShowProfile(false)} />
                )}
            </AnimatePresence>

            {/* Smart Invest Modal */}
            <AnimatePresence>
                {showSmartInvestModal && (
                    <SmartInvestModal onClose={() => setShowSmartInvestModal(false)} />
                )}
            </AnimatePresence>

            {/* Max Width Container */}
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tight">
                            FinWise
                        </h1>
                        <p className="text-xs text-gray-400 font-medium tracking-wide mt-1">
                            MODE: <span className="uppercase text-blue-400">{uiMode}</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Smart Invest Button */}
                        <button
                            onClick={handleSmartInvestClick}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${user.smart_saving?.enabled
                                    ? 'bg-green-500/20 border-green-500 text-green-400'
                                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                                }`}
                        >
                            <TrendingUp className="w-4 h-4" />
                            <span className="text-xs font-bold">
                                Smart Advisor
                            </span>
                        </button>

                        {/* Avatar Button */}
                        <button
                            onClick={() => setShowProfile(true)}
                            className="w-12 h-12 rounded-full border-2 border-white/10 overflow-hidden relative group transition-all hover:border-blue-400/50 shadow-lg"
                        >
                            {user.avatar_url ? (
                                <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                                    <User className="w-6 h-6 text-gray-400" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/10 transition-colors"></div>
                        </button>
                    </div>
                </header>

                {/* Dashboard Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

                    {/* Row 0: Wallet Carousel (Full Width on Mobile, Col-Span-8 on Desktop) */}
                    <div className="md:col-span-8">
                        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                            <WalletCarousel wallets={user.wallets} commitments={user.fixed_commitments} />
                        </motion.div>
                    </div>

                    {/* Row 1: Key Metrics (Plan & Archetype) */}
                    <div className="md:col-span-8 space-y-6">
                        {/* Plan Widget (if active) */}
                        {user.financial_plan && user.financial_plan.daily_limit > 0 && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                <PlanWidget plan={user.financial_plan} />
                            </motion.div>
                        )}

                        {/* Master Archetype Widget */}
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                            {renderArchetype()}
                        </motion.div>

                        {/* Charts Row (Nested Grid) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                                <SpendingTrendChart transactions={user.transactions} />
                            </motion.div>
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
                                <CategoryPieChart transactions={user.transactions} />
                            </motion.div>
                        </div>
                    </div>

                    {/* Row 1 Side: Oracle Chat (Sticky on Desktop) */}
                    <div className="md:col-span-4">
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                            className="sticky top-8"
                        >
                            <OracleChat />

                            {/* Plan Progress Mini-Chart */}
                            {user.financial_plan && user.financial_plan.daily_limit > 0 && (
                                <div className="mt-6">
                                    <PlanProgressChart plan={user.financial_plan} transactions={user.transactions} />
                                </div>
                            )}
                        </motion.div>
                    </div>

                    {/* Row 2: Quest Log (Full Width) */}
                    <div className="md:col-span-12">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            <h3 className="text-lg font-bold text-gray-300 mb-4 px-2">Quest Log</h3>
                            <QuestLog transactions={user.transactions} userId={user._id} />
                        </motion.div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Dashboard;
