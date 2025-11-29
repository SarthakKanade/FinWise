import React from 'react';
import { motion } from 'framer-motion';
import { Wallet, Banknote, Lock, CreditCard } from 'lucide-react';

const WalletCard = ({ type, amount, icon: Icon, color }) => (
    <div className={`glass-card p-4 min-w-[140px] flex flex-col items-start justify-between h-24 border-l-4 ${color} hover:scale-105 transition-transform cursor-pointer`}>
        <div className="flex items-center gap-2 text-gray-400 text-xs uppercase font-bold tracking-wider">
            <Icon size={14} />
            {type}
        </div>
        <div className="text-xl font-bold text-white">
            ${amount.toLocaleString()}
        </div>
    </div>
);

const WalletCarousel = ({ wallets, commitments }) => {
    if (!wallets) return null;

    // Convert Map/Object to Array
    const walletList = Object.entries(wallets).map(([key, value]) => ({
        type: key,
        amount: value
    }));

    // Calculate Locked Amount
    let lockedAmount = 0;
    if (commitments) {
        // Handle Map or Object
        const comms = commitments instanceof Map ? Object.fromEntries(commitments) : commitments;
        Object.values(comms).forEach(val => lockedAmount += val);
    }

    const getIcon = (type) => {
        switch (type.toLowerCase()) {
            case 'cash': return Banknote;
            case 'bank': return CreditCard;
            case 'vault': return Lock;
            case 'locked': return Lock; // Reusing Lock for now
            default: return Wallet;
        }
    };

    const getColor = (type) => {
        switch (type.toLowerCase()) {
            case 'cash': return 'border-green-500';
            case 'bank': return 'border-blue-500';
            case 'vault': return 'border-purple-500';
            case 'locked': return 'border-red-500/50 bg-red-900/10';
            default: return 'border-gray-500';
        }
    };

    return (
        <div className="w-full overflow-x-auto pb-4 scrollbar-hide">
            <div className="flex gap-4">
                {walletList.map((wallet) => (
                    <WalletCard
                        key={wallet.type}
                        type={wallet.type}
                        amount={wallet.amount}
                        icon={getIcon(wallet.type)}
                        color={getColor(wallet.type)}
                    />
                ))}

                {/* Locked Funds Card */}
                {lockedAmount > 0 && (
                    <WalletCard
                        type="Locked"
                        amount={lockedAmount}
                        icon={Lock}
                        color="border-red-500/50 bg-red-900/10 opacity-80"
                    />
                )}
            </div>
        </div>
    );
};

export default WalletCarousel;
