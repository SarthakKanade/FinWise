const axios = require('axios');

const API_URL = 'http://localhost:5001/api/chat/message';
const USER_ID = 'wallet_tester_01';

async function sendMessage(message) {
    try {
        console.log(`\n--- Sending: "${message}" ---`);
        const response = await axios.post(API_URL, {
            userId: USER_ID,
            message: message
        });
        const data = response.data;
        console.log("Coach says:", data.ai_message);
        console.log("Transaction:", data.transaction);
        console.log("Wallets Update:", data.updates.wallets);
        console.log("Total Balance:", data.updates.balance);
    } catch (error) {
        console.error("Error:", error.response ? error.response.data : error.message);
    }
}

async function runTest() {
    // 1. Initial Setup (Implicitly creates user via onboarding logic if not exists, 
    // but chat endpoint might expect existing user. 
    // Actually, logicEngine handles user creation/fetching? 
    // No, chat.js fetches user. If not found, it might error or create.
    // Let's assume we need to onboard first or just try. 
    // The chat endpoint usually requires an onboarded user.
    // Let's try sending a message. If it fails, we might need to hit onboarding first.
    // Actually, let's just use the 'test_plan_user' which we deleted. 
    // We'll use a new ID and hope the system handles new users gracefully or we might need to seed it.

    // Wait, chat.js:
    // let user = await User.findOne({ auth_id: userId });
    // if (!user) return res.status(404).json({ error: "User not found" });

    // So we MUST onboard first.

    console.log("Step 0: Onboarding User...");
    await axios.post('http://localhost:5001/api/onboarding/message', {
        userId: USER_ID,
        message: "I am a student, I have 1000 in bank and 500 cash."
    });

    // 2. Test Cash Income
    await sendMessage("Found $50 cash on the street");

    // 3. Test Bank Expense
    await sendMessage("Paid $200 for books via UPI");

    // 4. Test Vault Expense (Should trigger alert)
    await sendMessage("Spent $100 from my vault stash");
}

runTest();
