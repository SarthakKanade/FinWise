const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { processTransaction } = require('../services/logicEngine');
const { generateStoryImage } = require('../services/ImageGen');

// Main Chat Endpoint (The Brain Loop)
router.post('/message', async (req, res) => {
    try {
        const { userId, message } = req.body;

        // 1. Context Hydration
        const user = await User.findOne({ auth_id: userId });
        if (!user) return res.status(404).json({ error: "User not found" });

        // 2. Logic Engine (Judge + Math)
        const result = await processTransaction(user, message);
        const { transaction, is_need, coach_message, updates } = result;

        let savedTransaction = null;

        // 3. Database Update
        if (transaction.amount > 0) {
            // Push Transaction
            const newTransaction = {
                desc: transaction.desc || message,
                amount: transaction.amount,
                category: transaction.category,
                transaction_type: transaction.type, // Map from AI 'type' to DB 'transaction_type'
                isNeed: is_need,
                date: new Date(),
                story_pending: !is_need, // Trigger story if it's a WANT
                story_image_url: ""
            };

            user.transactions.push(newTransaction);

            // Update Balance & Game State
            user.data.set('balance', updates.balance);
            user.game_state = updates.game_state;

            // Explicitly mark wallets as modified since it's a Map
            user.markModified('wallets');

            await user.save();

            // Get the saved transaction (last one)
            savedTransaction = user.transactions[user.transactions.length - 1];

            // 4. Async Story Trigger (Fire and Forget)
            if (!is_need) {
                generateStoryImage(transaction, user).then(async (imageUrl) => {
                    console.log("Image Generated:", imageUrl);
                    // Update the specific transaction
                    await User.updateOne(
                        { "transactions._id": savedTransaction._id },
                        {
                            $set: {
                                "transactions.$.story_image_url": imageUrl,
                                "transactions.$.story_pending": false
                            }
                        }
                    );
                }).catch(err => console.error("Async Story Error:", err));
            }
        }

        res.json({
            ai_message: coach_message,
            transaction: savedTransaction || transaction,
            game_state: updates.game_state,
            balance: updates.balance,
            updates: updates // Return full updates object including wallets
        });

    } catch (error) {
        console.error("Chat Error:", error);
        res.status(500).json({ error: "Failed to process message" });
    }
});

module.exports = router;
