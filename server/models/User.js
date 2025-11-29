const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    // We only strictly need to know WHO they are.
    auth_id: { type: String, required: true },
    name: String,

    // EVERYTHING ELSE goes here. 
    // We use a flexible 'Map' type. This is a "Black Box" to MongoDB.
    // The AI can add "income", "diabetes", "dog_name", "crypto_wallet" — anything.
    data: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        default: {}
    },

    // Phase 10: Multi-Wallet System
    wallets: {
        type: Map,
        of: Number,
        default: { "cash": 0, "bank": 0, "vault": 0 }
    },
    totalBalance: { type: Number, default: 0 },

    // Phase 11: True Disposable Income
    fixed_commitments: {
        type: Map,
        of: Number,
        default: {} // e.g., { "rent": 15000, "emi": 5000, "tax": 2000 }
    },
    gross_income: { type: Number, default: 0 },
    disposable_income: { type: Number, default: 0 },

    // Phase 12: Smart Saving & Investment Advice
    smart_saving: {
        enabled: { type: Boolean, default: false },
        risk_tolerance: { type: String, enum: ['Low', 'Moderate', 'High', 'Unknown'], default: 'Unknown' },
        preferences: [String] // e.g., "Crypto", "Stocks", "Gold"
    },

    // For Phase 2: Transaction History
    age: Number,
    avatar_url: { type: String, default: "" },
    avatar_prompt: { type: String, default: "" }, // Description for consistency

    // Phase 7: Dynamic Financial Plan
    financial_plan: {
        strategy: { type: String, default: "Standard" }, // e.g., "Aggressive Saver", "Survival Mode"
        target_date: Date,
        daily_limit: { type: Number, default: 0 },
        total_goal: { type: Number, default: 0 },
        current_saved: { type: Number, default: 0 },
        status: { type: String, default: "On Track" }, // "On Track", "At Risk", "Ahead"
        last_recalc: Date
    },

    transactions: [{
        desc: String,
        amount: Number,
        category: String,
        transaction_type: String, // Renamed from 'type' to avoid Mongoose conflict
        isNeed: Boolean,
        date: { type: Date, default: Date.now },
        story_image_url: { type: String, default: "" }, // For Phase 4
        story_pending: { type: Boolean, default: false }
    }],

    // For Phase 2: Game State (Calculated Metrics)
    game_state: {
        metric_type: { type: String, default: 'hp' }, // 'hp' or 'days_left' or 'goal_percent'
        metric_value: { type: Number, default: 100 },
        ui_mode: { type: String, default: 'standard' } // 'survival', 'growth', 'crisis', 'standard'
    }
});

module.exports = mongoose.model('User', UserSchema);
