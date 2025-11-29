require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const { generateAvatar } = require('./services/ImageGen');

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("DB Connected");

        const user = await User.findOne({ auth_id: "test_plan_user" });
        if (!user) {
            console.log("User not found");
            return;
        }

        console.log("Generating Avatar for:", user.name);
        const avatarUrl = await generateAvatar(user);
        console.log("Avatar Generated:", avatarUrl);
        console.log("Prompt:", user.avatar_prompt);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

run();
