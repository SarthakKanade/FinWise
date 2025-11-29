const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { generateAvatar } = require('../services/ImageGen');
const { generateInitialPlan } = require('../services/PlanEngine');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

router.post('/message', async (req, res) => {
    try {
        const { userId, message } = req.body;

        // ... (Find or Create User)
        let user = await User.findOne({ auth_id: userId });
        if (!user) {
            user = new User({ auth_id: userId, name: "New User" });
            await user.save();
        }

        // 2. The System Prompt (The Data Miner & Contextual Interviewer)
        const systemPrompt = `
        You are the "Architect" of a financial game. Your job is to interview the user to build their profile.
        
        **Current User Profile:** ${JSON.stringify(user.data)}
        **Last Question Asked:** "${user.data.last_question || 'None'}"
        **User Input:** '${message}'
        
        ---
        ### STEP 1: CLASSIFY ARCHETYPE (Mental Step)
        - **TRACKER**: Just tracks expenses.
        - **SAVER**: Saving for a goal.
        - **DEBTOR**: In debt.
        - **BUDGETER**: Wants to limit spending.
        - **UNKNOWN**: Default to probing.

        ### STEP 2: CHECK DATA GAPS (Mental Step)
        
        **A. UNIVERSAL REQUIREMENTS (Must Have):**
        1. **Name**
        2. **Age** (Crucial for Avatar generation)
        3. **Role** (e.g., Student, Worker, Freelancer)
        4. **Income/Budget** (Financial Baseline)

        **B. TRUE DISPOSABLE INCOME (Crucial):**
        - **Context Check**:
          - If User is 'Student' or Income < 25k: Assume 'In-Hand' (No Tax).
          - If User is 'Salary' and Income > 50k: **ASK**: "Is that pre-tax or in-hand?"
        - **Liability Check**:
          - **ALWAYS ASK**: "Do you have any fixed EMIs, Loans, or Rent that get cut automatically?"
        - **Goal**: Find the **disposable_monthly_limit** (Gross - Commitments).

        **C. FINANCIAL CONTEXT (Should Have - Ask once if missing):**
        1. **Spending Weakness/Hobby** (e.g., Video Games, Shopping, Dining)
        2. **Medical Conditions** (Affects "Need" judgment)
        3. **Debt/Loans** (Even if not the main focus)

        **D. ARCHETYPE REQUIREMENTS:**
        - **SAVER**: Goal Item, Goal Cost.
        - **DEBTOR**: Debt Amount.
        - **BUDGETER**: Monthly Limit.

        ### STEP 3: STRATEGY & RESPONSE (Action Step)
        1. **Extract** all facts (snake_case).
           - Look for: \`gross_income\`, \`fixed_emis\`, \`tax_estimate\`, \`rent\`.
        2. **Prioritize Questions**:
           - **Priority 1**: Missing UNIVERSAL Requirements.
           - **Priority 2**: Clarifying Gross vs Net (if high income) or asking about EMIs.
           - **Priority 3**: Missing ARCHETYPE Requirements.
           - **Priority 4**: Missing FINANCIAL CONTEXT.
        3. **Completion**:
           - Set "context_complete": true IF you have asked about EMIs/Tax and received an answer.
           - Set "is_complete": true ONLY if Universal + Archetype + Context are met.

        ---
        ### OUTPUT JSON FORMAT:
        {
          "archetype": "TRACKER" | "SAVER" | "DEBTOR" | "BUDGETER" | "UNKNOWN",
          "extracted_data": {
            "key": "value",
            "gross_income": Number,
            "fixed_emis": Number,
            "tax_estimate": Number
          },
          "next_question": "Your question here.",
          "context_complete": boolean,
          "is_complete": boolean
        }
        `;

        // 3. Call Gemini
        const result = await model.generateContent(systemPrompt);
        const responseText = result.response.text();
        console.log("AI Response Raw:", responseText);

        // Clean up JSON string if needed (remove markdown code blocks)
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        const jsonString = jsonMatch ? jsonMatch[0] : responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        const aiResponse = JSON.parse(jsonString);

        // 4. The Save (Merge Update)
        const { extracted_data, next_question, is_complete, archetype, context_complete } = aiResponse;

        if ((extracted_data && Object.keys(extracted_data).length > 0) || context_complete || next_question) {
            const updatePayload = {};

            if (extracted_data) {
                for (const [key, value] of Object.entries(extracted_data)) {
                    updatePayload[`data.${key}`] = value;
                    // Also save to root fields if they match
                    if (key === 'age') updatePayload['age'] = value;
                    if (key === 'name') updatePayload['name'] = value;

                    // Phase 11: True Disposable Income
                    if (key === 'gross_income') updatePayload['gross_income'] = value;
                    if (['fixed_emis', 'tax_estimate', 'rent'].includes(key)) {
                        updatePayload[`fixed_commitments.${key}`] = value;
                    }
                }

                // Calculate Disposable Income if Gross is present
                // Note: We might need to fetch existing commitments if not in this payload, 
                // but for now let's assume onboarding provides them or we update incrementally.
                // Actually, $set on nested Map fields works, but we can't easily calc disposable here 
                // without fetching full user. 
                // Let's do a quick calc if we have the data, otherwise LogicEngine handles it.
                // Or better: LogicEngine handles the "Budget" calculation.
                // Here we just save the raw data.
            }

            if (context_complete) {
                updatePayload[`data.context_complete`] = true;
            }

            if (next_question) {
                updatePayload[`data.last_question`] = next_question;
            }

            // Also save the archetype if determined
            if (archetype && archetype !== 'UNKNOWN') {
                updatePayload[`data.archetype`] = archetype;
            }

            // Use $set to merge new data into the 'data' map
            await User.updateOne({ auth_id: userId }, { $set: updatePayload });

            // Fetch updated user to return
            user = await User.findOne({ auth_id: userId });
        }

        // 5. Trigger Async Services (Avatar & Plan)
        if (is_complete) {
            console.log("Onboarding Complete. Triggering Services...");

            // Avatar
            if (!user.avatar_url) {
                generateAvatar(user).catch(err => console.error("Avatar Gen Error:", err));
            }

            // Financial Plan
            generateInitialPlan(user).then(plan => {
                console.log("Initial Plan Generated:", plan);
            }).catch(err => console.error("Plan Gen Error:", err));
        }

        res.json({
            ai_message: next_question,
            extracted_data: extracted_data || {},
            user_data: user.data,
            fixed_commitments: user.fixed_commitments, // Return for verification
            is_complete: is_complete || false
        });

    } catch (error) {
        console.error("Onboarding Error:", error);
        res.status(500).json({ error: "Failed to process message" });
    }
});

module.exports = router;
