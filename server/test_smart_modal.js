const axios = require('axios');

const CHAT_URL = 'http://localhost:5001/api/chat/message';
const USER_ID = 'investor_01';

async function runTest() {
    console.log("--- Testing Smart Modal Logic ---");

    // 1. Simulate Modal Opening (System Message Trigger)
    // This happens when the modal mounts and risk is Unknown.
    console.log("\nStep 1: Modal Opens -> Sending System Message...");
    try {
        let res = await axios.post(CHAT_URL, {
            userId: USER_ID,
            message: "System: Smart Saving is enabled but Risk Profile is Unknown. Please ask the user for their risk tolerance."
        });
        console.log("AI Response (Should be Risk Question):", res.data.ai_message);
    } catch (e) {
        console.error("Error:", e.message);
    }

    // 2. Simulate User Reply in Modal
    console.log("\nStep 2: User replies 'High Risk' in Modal...");
    try {
        let res = await axios.post(CHAT_URL, {
            userId: USER_ID,
            message: "I am a risk taker. High risk."
        });
        console.log("AI Response (Should confirm High Risk):", res.data.ai_message);
        console.log("Risk Update:", res.data.risk_update); // This field might not be in response unless I added it to output JSON in logicEngine.
        // Wait, logicEngine returns it in `updates` or just uses it internally?
        // logicEngine returns `updates` object. Let's check `res.data`.
    } catch (e) {
        console.error("Error:", e.message);
    }
}

runTest();
