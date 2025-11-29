import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [aiMessage, setAiMessage] = useState("Welcome back! I'm watching your wallet.");

    const API_URL = 'http://localhost:5001/api';

    // Fetch user by Auth ID (The one we generate in Onboarding)
    const loginByAuthId = async (authId) => {
        try {
            // We need an endpoint that finds by auth_id. 
            // Existing /api/user/:id usually expects _id. 
            // Let's assume we'll create/use /api/user/auth/:authId or just use the chat endpoint to hydrate?
            // Actually, let's just use the onboarding endpoint's return value or add a specific route.
            // For now, let's try to fetch by the standard route if we have _id, 
            // BUT OnboardingChat only knows authId initially.
            // Let's add a simple route in server.js: app.get('/api/user/auth/:authId')

            const res = await axios.get(`${API_URL}/user/auth/${authId}`);
            setUser(res.data);
            setLoading(false);
            localStorage.setItem('finwise_uid', authId);
        } catch (err) {
            console.error("Error logging in:", err);
            // If not found, that's okay, we stay in onboarding
            setLoading(false);
        }
    };

    const refreshUser = async () => {
        if (user?.auth_id) {
            await loginByAuthId(user.auth_id);
        }
    };

    useEffect(() => {
        const storedAuthId = localStorage.getItem('finwise_uid');
        if (storedAuthId) {
            loginByAuthId(storedAuthId);
        } else {
            setLoading(false);
        }
    }, []);

    return (
        <UserContext.Provider value={{ user, loading, error, aiMessage, loginByAuthId, refreshUser }}>
            {children}
        </UserContext.Provider>
    );
};
