const { GoogleGenerativeAI } = require("@google/generative-ai");
const User = require('../models/User');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// Helper to clean JSON
const cleanJSON = (text) => {
    const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonString);
};

async function generateInitialPlan(user) {
    try {
        const userData = user.data instanceof Map ? Object.fromEntries(user.data) : user.data;

        const systemPrompt = `
        You are a Financial Strategist. Create a "Financial Plan" for this user.
        
        **User Profile**: ${JSON.stringify(userData)}
        **Goal**: ${userData.goal_item || "General Savings"} ($${userData.goal_cost || 0})
        **Income**: ${userData.income || userData.budget || 0}
        
        **Task**:
        1. Determine a realistic "Daily Spend Limit" (after fixed costs/savings).
        2. Set a "Strategy Name" (e.g., "Aggressive Growth", "Steady Saver").
        3. Estimate a "Target Date" for their goal (if applicable).
        
        **Output JSON**:
        {
            "daily_limit": Number,
            "strategy": "String",
            "target_date": "YYYY-MM-DD" (or null),
            "total_goal": Number,
            "message": "Brief explanation of the plan."
        }
        `;

        const result = await model.generateContent(systemPrompt);
        const planData = cleanJSON(result.response.text());

        // Update User
        user.financial_plan = {
            strategy: planData.strategy,
            daily_limit: planData.daily_limit,
            total_goal: planData.total_goal || userData.goal_cost || 0,
            target_date: planData.target_date ? new Date(planData.target_date) : null,
            status: "On Track",
            last_recalc: new Date(),
            current_saved: 0
        };

        await user.save();
        return planData;

    } catch (error) {
        console.error("Plan Gen Error:", error);
        return null;
    }
}

async function checkAndRecalculate(user, transaction) {
    try {
        const plan = user.financial_plan;
        if (!plan || !plan.daily_limit) return null;

        // 1. Check Deviation
        // Simple Logic: If transaction > 2x Daily Limit, it's a risk.
        // Or if Balance < Expected.
        // Let's use AI to judge the impact.

        const systemPrompt = `
        Analyze this transaction against the user's financial plan.
        
        **Plan**: Daily Limit $${plan.daily_limit}, Strategy: ${plan.strategy}, Status: ${plan.status}
        **Transaction**: "${transaction.desc}" for $${transaction.amount} (${transaction.isNeed ? 'Need' : 'Want'})
        **Current Balance**: $${user.data.get('balance')}
        
        **Task**:
        1. Does this transaction derail the plan?
        2. If yes, calculate a NEW (lower) Daily Limit to recover.
        3. Determine new Status ("On Track", "At Risk", "Critical").
        
        **Output JSON**:
        {
            "recalculate": boolean,
            "new_daily_limit": Number (or null if no change),
            "new_status": "String",
            "feedback_message": "Advice for the user."
        }
        `;

        const result = await model.generateContent(systemPrompt);
        const analysis = cleanJSON(result.response.text());

        if (analysis.recalculate || analysis.new_status !== plan.status) {
            // Update Plan
            if (analysis.new_daily_limit) plan.daily_limit = analysis.new_daily_limit;
            plan.status = analysis.new_status;
            plan.last_recalc = new Date();

            await user.save();
        }

        return analysis;

    } catch (error) {
        console.error("Plan Check Error:", error);
        return null;
    }
}

module.exports = { generateInitialPlan, checkAndRecalculate };
