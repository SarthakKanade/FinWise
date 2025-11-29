require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('./models/User');

const app = express();
const port = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Gemini Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// Routes

// Get User State
app.get('/api/user/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Setup/Create User
app.post('/api/user/setup', async (req, res) => {
    try {
        const { name, weeklyLimit, goalTitle, goalAmount, persona, savingStyle } = req.body;
        const user = new User({
            name,
            budgetSettings: { weeklyLimit },
            goal: { title: goalTitle, targetAmount: goalAmount },
            currentStatus: { balance: weeklyLimit, hp: 100 },
            persona: persona || 'Standard',
            savingStyle: savingStyle || 'Balanced'
        });
        await user.save();
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Process Input (The Brain)
app.post('/api/process-input', async (req, res) => {
    try {
        const { userId, text } = req.body;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Context Injection
        const isTrackingMode = user.appMode === 'Tracking' || !user.budgetSettings.weeklyLimit;

        const prompt = `
      You are FinWise, a financial coach.
      
      User Profile:
      - Name: ${user.name}
      - Mode: ${isTrackingMode ? 'Expense Tracking Only' : 'Budgeting & Goals'}
      - Goal: ${user.goal.title || 'None'} 
      - Persona: ${user.persona}
      - Budget HP: ${isTrackingMode ? 'Infinite' : user.currentStatus.hp + '%'}
      
      Input: "${text}"
      
      Your Tasks:
      1. **Analyze Context**: Is this purchase a NEED or a WANT?
      2. **Extract Data**: Amount (number) and Category (string).
      3. **Generate Response (ai_message)**:
         - **Style**: Follow "${user.persona}".
         - **Content**:
           - If Tracking Mode: Just acknowledge the expense and comment on the category/habit. NO scolding about budgets or goals.
           - If Budgeting Mode: Roast/Support based on HP and Needs/Wants.
      
      Output ONLY valid JSON: { "amount": Number, "category": String, "isNeed": Boolean, "ai_message": String }
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const textResponse = response.text();
        const jsonString = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
        const aiData = JSON.parse(jsonString);

        // Update User State
        if (aiData.amount > 0) {
            user.currentStatus.balance -= aiData.amount;

            // Calculate HP only if budgeting
            if (!isTrackingMode && user.budgetSettings.weeklyLimit > 0) {
                const budgetRatio = user.currentStatus.balance / user.budgetSettings.weeklyLimit;
                user.currentStatus.hp = Math.max(0, Math.min(100, Math.round(budgetRatio * 100)));
            } else {
                user.currentStatus.hp = 100; // Always full in tracking mode
            }

            user.transactions.push({
                description: text,
                amount: aiData.amount,
                category: aiData.category,
                isNeed: aiData.isNeed,
                date: new Date()
            });

            await user.save();
        }

        res.json({
            user,
            ai_message: aiData.ai_message
        });

    } catch (err) {
        console.error("Error processing input:", err);
        res.status(500).json({ error: err.message });
    }
});

// Onboarding Route (New Phase 1)
const onboardingRoutes = require('./routes/onboarding');
app.use('/api/onboarding', onboardingRoutes);

// Chat Route (New Phase 2)
const chatRoutes = require('./routes/chat');
app.use('/api/chat', chatRoutes);

// Fetch User by Auth ID (for Context Hydration)
app.get('/api/user/auth/:authId', async (req, res) => {
    try {
        const user = await User.findOne({ auth_id: req.params.authId });
        if (!user) return res.status(404).json({ error: "User not found" });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Smart Saving Toggle
app.post('/api/user/smart-saving', async (req, res) => {
    try {
        const { userId, enabled } = req.body;
        const user = await User.findOne({ auth_id: userId });
        if (!user) return res.status(404).json({ error: "User not found" });

        if (!user.smart_saving) user.smart_saving = {};
        user.smart_saving.enabled = enabled;

        // If enabling for first time, ensure risk is set to Unknown to trigger assessment
        if (enabled && !user.smart_saving.risk_tolerance) {
            user.smart_saving.risk_tolerance = 'Unknown';
        }

        await user.save();
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Old Onboarding Chat Endpoint (Deprecated) - Removed


app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
