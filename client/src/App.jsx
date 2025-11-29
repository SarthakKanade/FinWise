import React from 'react';
import { UserProvider } from './context/UserContext';
import Dashboard from './pages/Dashboard';
import OnboardingChat from './components/OnboardingChat';
import { useContext } from 'react';
import { UserContext } from './context/UserContext';

// Wrapper to handle Onboarding vs Dashboard logic
const Main = () => {
  const { user, loading } = useContext(UserContext);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  // If no user or no data yet, show Onboarding
  // In Phase 1, we save 'auth_id' and 'name'. 
  // If 'data' is empty, maybe we still show Onboarding? 
  // Let's assume if user exists, we show Dashboard, and Dashboard handles empty states or redirects.
  // Actually, OnboardingChat sets up the user.
  if (!user) return <OnboardingChat />;

  return <Dashboard />;
};

function App() {
  return (
    <UserProvider>
      <Main />
    </UserProvider>
  );
}

export default App;
