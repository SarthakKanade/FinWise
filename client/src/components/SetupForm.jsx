import React, { useState, useContext } from 'react';
import { UserContext } from '../context/UserContext';

const SetupForm = () => {
    const { setupUser } = useContext(UserContext);
    const [formData, setFormData] = useState({
        name: '',
        weeklyLimit: '',
        goalTitle: '',
        goalAmount: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setupUser(
            formData.name,
            Number(formData.weeklyLimit),
            formData.goalTitle,
            Number(formData.goalAmount)
        );
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
            <div className="w-full max-w-md bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-700">
                <h1 className="text-3xl font-bold text-white mb-2 text-center">FinWise AI</h1>
                <p className="text-gray-400 text-center mb-8">Gamify your budget. Roast your spending.</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Your Name</label>
                        <input
                            type="text"
                            required
                            className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Weekly Budget ($)</label>
                        <input
                            type="number"
                            required
                            className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.weeklyLimit}
                            onChange={(e) => setFormData({ ...formData, weeklyLimit: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Goal (e.g. PS5)</label>
                            <input
                                type="text"
                                required
                                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.goalTitle}
                                onChange={(e) => setFormData({ ...formData, goalTitle: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Target ($)</label>
                            <input
                                type="number"
                                required
                                className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.goalAmount}
                                onChange={(e) => setFormData({ ...formData, goalAmount: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors mt-4"
                    >
                        Start My Journey
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SetupForm;
