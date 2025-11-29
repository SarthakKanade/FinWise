const { GoogleGenerativeAI } = require("@google/generative-ai");
const { checkAndRecalculate } = require('./PlanEngine');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// ... (helper functions)

/**
 * The Logic Engine: Analyzes input and applies game mechanics.
 */
const processTransaction = async (user, userMessage) => {
    try {
        // 1. Context Hydration & Judge Prompt
        const systemPrompt = `
        You are the Logic Engine for a finance game.
        
        **User Profile:** ${JSON.stringify(user.data)}
        **Wallets:** ${JSON.stringify(user.wallets || {})}
        **Smart Saving:** ${user.smart_saving?.enabled ? 'ON' : 'OFF'}
        **Risk Profile:** ${user.smart_saving?.risk_tolerance || 'Unknown'}
        **Input:** '${userMessage}'

        **TASKS:**
        1. **Extract:** { amount, category, type (expense/income), source_wallet }
           - **INCOME**: Salary, Allowance, Gift, Found Money, Sold Item.
           - **EXPENSE**: Bought, Paid, Spent, Lost.
           - **Source Wallet Detection**:
             - "Paid cash" -> source_wallet: "cash"
             - "UPI", "GPay", "Card" -> source_wallet: "bank"
             - "From stash", "From vault" -> source_wallet: "vault"
             - **Default**: If unknown, use "cash" for < 500, "bank" for >= 500.
           - **Rule**: Amount must ALWAYS be a positive number.
        2. **Judge:** Is this a **NEED** or a **WANT**?
           - *Rule:* Use the User Profile. 
           - If 'Student' and bought 'Video Games' -> WANT.
           - If 'Medical Condition' and bought 'Meds' -> NEED.
           - If 'Gig Worker' and bought 'Gas' -> NEED (Work Expense).
        3. **Coach:** Generate a 1-sentence reaction.
           - *Tone:* Match the user's persona or role.
           - If 'Student' -> Be like a strict hostel warden or broke friend.
           - If 'Gig Worker' -> Be like a business partner.
           - If 'Standard' -> Be a supportive coach.
           - **Vault Alert**: If source_wallet is "vault" and type is "expense", be a strict guard. "Are you sure? That's locked savings!"
        4. **Smart Advisor (CRITICAL - If Smart Saving is ON):**
           - **Check Input**: Is the user answering the risk question? (e.g., "High risk", "Safe", "Balanced").
           - **If ANSWERING**: Set \`risk_update\` to "Low", "Moderate", or "High". Coach message: "Got it! I've updated your risk profile to [Level]."
           - **If NOT Answering AND Risk Profile is 'Unknown'**: YOU MUST ASK: "Since you want smart advice, are you a risk-taker (High), prefer balance (Moderate), or safety first (Low)?"
           - **Investment Advice**: If Risk is known (or just updated) AND user has surplus (Income > Expense), suggest a specific instrument (e.g., "Put ₹500 in a Nifty 50 SIP" for Moderate, "Buy a Govt Bond" for Low).

        **OUTPUT JSON:**
        {
          "transaction": {
            "amount": Number,
            "category": "String",
            "type": "expense" | "income",
            "desc": "String (short description)",
            "source_wallet": "String"
          },
          "is_need": Boolean,
          "coach_message": "String",
          "risk_update": "Low" | "Moderate" | "High" | null // MANDATORY: Set this if user answers risk question
        }
        `;

        const result = await model.generateContent(systemPrompt);
        const responseText = result.response.text();
        const jsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        console.log("AI Response Raw:", jsonString); // Debugging
        const aiResponse = JSON.parse(jsonString);

        // 2. The Math Switch (Polymorphic Logic)
        const { transaction, is_need, coach_message, risk_update } = aiResponse;

        // Update Risk Profile if detected
        if (risk_update && user.smart_saving) {
            user.smart_saving.risk_tolerance = risk_update;
            // We don't need to explicitly save here as we save later with transactions, 
            // but we should ensure smart_saving object exists.
            // It should exist if enabled.
        }

        const userData = user.data instanceof Map ? Object.fromEntries(user.data) : user.data;

        // Initialize Wallets if missing (Migration)
        if (!user.wallets) {
            user.wallets = new Map();
            user.wallets.set('cash', 0);
            user.wallets.set('bank', 0);

            // Try to migrate old balance
            let oldBalance = parseFloat(userData.balance || userData.monthly_budget || 0);
            user.wallets.set('bank', oldBalance); // Default to bank
        }

        const sourceWallet = transaction.source_wallet || 'bank';
        let currentWalletBalance = user.wallets.get(sourceWallet) || 0;

        // Update Wallet Balance
        if (transaction.type === 'expense') {
            currentWalletBalance -= transaction.amount;
        } else {
            currentWalletBalance += transaction.amount;
        }

        user.wallets.set(sourceWallet, currentWalletBalance);

        // Recalculate Total Balance
        let totalBalance = 0;
        for (let amount of user.wallets.values()) {
            totalBalance += amount;
        }
        user.totalBalance = totalBalance;

        // Calculate Game Metric based on User Type/Mode
        // Note: We use totalBalance (or specific wallet logic) for metrics
        // For now, let's use totalBalance - vault (Liquid Assets) for Runway/HP?
        // Or just totalBalance. Let's stick to totalBalance for simplicity for now, 
        // but maybe exclude Vault for "Runway" later as per request.

        // Request: "Money in the Vault does not count towards your daily 'Runway' (Fuel Tank)."
        let liquidBalance = totalBalance - (user.wallets.get('vault') || 0);

        let metricType = 'hp';
        let metricValue = 100;
        let uiMode = 'standard';

        // Logic Switch
        if (userData.role === 'student' || userData.role === 'gig_worker' || userData.income_type === 'irregular') {
            // --- SURVIVAL MODE (Runway) ---
            uiMode = 'survival';
            metricType = 'days_left';
            const dailySpend = userData.avg_daily_spend || 300; // Default fallback
            // Prevent division by zero
            metricValue = dailySpend > 0 ? liquidBalance / dailySpend : 0; // Use Liquid Balance
            // Cap visual at reasonable max (e.g., 30 days) for the gauge, but store actual
            metricValue = parseFloat(metricValue.toFixed(1));

        } else if (userData.goal_target && userData.goal_target > 0) {
            // --- GROWTH MODE (Target) ---
            uiMode = 'growth';
            metricType = 'goal_percent';
            // For Growth, Balance = Savings.
            metricValue = (liquidBalance / userData.goal_target) * 100; // Use Liquid Balance
            metricValue = Math.min(100, Math.max(0, parseFloat(metricValue.toFixed(1))));

        } else if (userData.debt_amount && userData.debt_amount > 0) {
            // --- CRISIS MODE (Debt) ---
            uiMode = 'crisis';
            metricType = 'debt_remaining';
            metricValue = userData.debt_amount;
            // In Crisis, maybe balance is used to pay off debt? 
            // For now, let's keep it simple.

        } else {
            // --- STANDARD MODE (Budget HP) ---
            uiMode = 'standard';
            metricType = 'hp';

            // Phase 11: True Disposable Income Logic
            let monthlyBudget = parseFloat(userData.monthly_budget) || 5000; // Default

            if (user.gross_income > 0) {
                let totalCommitments = 0;
                if (user.fixed_commitments) {
                    for (let val of user.fixed_commitments.values()) {
                        totalCommitments += val;
                    }
                }
                // Disposable = Gross - Commitments
                // If user hasn't set a manual budget, use this.
                // Or if they have, maybe this overrides? Let's use Disposable as the "Real Limit".
                const disposable = user.gross_income - totalCommitments;
                if (disposable > 0) {
                    monthlyBudget = disposable;
                }
            }

            // HP Formula: (Remaining / Total) * 100
            // Remaining should be: Disposable - Expenses
            // But 'newBalance' tracks total money. 
            // If we want "True Budget", we should track "Available for Spending".
            // If 'newBalance' includes the committed money (e.g. in Bank), 
            // then (newBalance - Commitments) / Disposable is the ratio.

            // Let's assume 'newBalance' is Total Liquidity.
            // Committed money is "Locked".
            // So Available = newBalance - totalCommitments (assuming they haven't been paid yet).
            // This is complex if they ARE paid. 
            // For simplicity/Game Logic: We treat Commitments as "Reserved".
            // So HP = (TotalBalance - Reserved) / (Gross - Reserved) * 100

            let totalCommitments = 0;
            if (user.fixed_commitments) {
                for (let val of user.fixed_commitments.values()) {
                    totalCommitments += val;
                }
            }

            const availableLiquidity = liquidBalance - totalCommitments; // liquidBalance is Total - Vault
            const trueBudget = monthlyBudget; // This is Disposable (Gross - Commitments)

            metricValue = (availableLiquidity / trueBudget) * 100;
            metricValue = Math.min(100, Math.max(0, Math.round(metricValue)));
        }

        // 4. Plan Check (New)
        let planFeedback = "";
        if (user.financial_plan && user.financial_plan.daily_limit > 0) {
            const planResult = await checkAndRecalculate(user, transaction);
            if (planResult && planResult.feedback_message) {
                planFeedback = `\n\n📉 **Plan Update**: ${planResult.feedback_message}`;
            }
        }

        return {
            transaction,
            is_need,
            coach_message: coach_message + planFeedback,
            updates: {
                balance: totalBalance, // Return total for simple UI, but we have wallets now
                wallets: Object.fromEntries(user.wallets), // Send back wallets for UI
                game_state: {
                    metric_type: metricType,
                    metric_value: metricValue,
                    ui_mode: uiMode
                }
            }
        };

    } catch (error) {
        console.error("Logic Engine Error:", error);
        throw error;
    }
};

module.exports = { processTransaction };
