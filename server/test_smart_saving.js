const axios = require('axios');

const TOGGLE_URL = 'http://localhost:5001/api/user/smart-saving';
const CHAT_URL = 'http://localhost:5001/api/chat/message';
const USER_ID = 'investor_01';

async function runTest() {
    console.log("--- Testing Smart Saving Logic ---");

    // 0. Setup User (Implicit via Onboarding or just Chat if logicEngine handles creation? 
    // LogicEngine assumes user exists. Let's use onboarding first.)
    await axios.post('http://localhost:5001/api/onboarding/message', {
        userId: USER_ID,
        message: "I earn 50000 per month."
    });

    // 1. Enable Smart Saving
    console.log("\nStep 1: Enabling Smart Saving...");
    await axios.post(TOGGLE_URL, {
        userId: USER_ID,
        enabled: true
    });
    console.log("Smart Saving Enabled.");

    // 2. Trigger Risk Assessment (Send a generic message)
    console.log("\nStep 2: Triggering Risk Assessment...");
    let res = await axios.post(CHAT_URL, {
        userId: USER_ID,
        message: "I saved 5000 this month."
    });
    console.log("Coach says:", res.data.ai_message);
    // Expecting question about Risk Tolerance

    // 3. Provide Risk Profile
    console.log("\nStep 3: User answers 'I prefer safety first (Low Risk)'");
    res = await axios.post(CHAT_URL, {
        userId: USER_ID,
        message: "I prefer safety first. Low risk."
    });
    console.log("Coach says:", res.data.ai_message);
    // Expecting confirmation or advice

    // 4. Trigger Investment Advice (Surplus)
    console.log("\nStep 4: User has surplus 'I have 10k extra to invest'");
    res = await axios.post(CHAT_URL, {
        userId: USER_ID,
        message: "I have 10000 extra to invest."
    });
    console.log("Coach says:", res.data.ai_message);
    // Expecting specific advice (e.g., FD/Bond)
}

runTest();
