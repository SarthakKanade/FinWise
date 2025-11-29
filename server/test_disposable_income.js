const axios = require('axios');

const API_URL = 'http://localhost:5001/api/onboarding/message';
const CHAT_URL = 'http://localhost:5001/api/chat/message';
const USER_ID = 'high_income_user_01';

async function runTest() {
    console.log("--- Testing True Disposable Income Logic ---");

    // 1. Initial Onboarding (High Income)
    console.log("\nStep 1: User says 'I earn 1 Lakh'");
    let res = await axios.post(API_URL, {
        userId: USER_ID,
        message: "My name is Richie, I'm 30, a Software Engineer, and I earn 100000 per month."
    });
    console.log("AI Response:", res.data.ai_message);

    // 2. Clarification (Gross vs Net)
    console.log("\nStep 2: User clarifies 'That's Gross. In-hand is 85k. I have a 10k EMI.'");
    res = await axios.post(API_URL, {
        userId: USER_ID,
        message: "That 1L is Gross. My in-hand is around 85k. Also I have a car loan EMI of 10000."
    });
    console.log("AI Response:", res.data.ai_message);
    console.log("Extracted Data:", res.data.extracted_data);
    console.log("User Data (Commitments):", res.data.fixed_commitments);
    console.log("User Data (Gross):", res.data.user_data.gross_income); // This might also be wrong if I saved it to root

    // 3. Verify Logic Engine Calculation
    // We'll send a dummy message to trigger logic engine and check the 'game_state' updates
    console.log("\nStep 3: Checking Health Bar Calculation via Chat");
    res = await axios.post(CHAT_URL, {
        userId: USER_ID,
        message: "How much can I spend?"
    });
    console.log("Coach says:", res.data.ai_message);
    // We can't directly see the calculated budget in response, but we can infer or check logs if we had them.
    // However, we can check if the 'game_state' metric value makes sense if we spent something.
    // Let's just rely on the extraction for now.
}

runTest();
