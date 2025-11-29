require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const { generateInitialPlan } = require('./services/PlanEngine');

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("DB Connected");

        const user = await User.findOne({ auth_id: "test_plan_user" });
        if (!user) {
            console.log("User not found");
            return;
        }

        console.log("Generating Plan for:", user.name);
        const plan = await generateInitialPlan(user);
        console.log("Plan Generated:", plan);

        console.log("User Financial Plan:", user.financial_plan);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

run();
