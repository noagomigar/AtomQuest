import React, { useState } from 'react';
import { AppRoute, GameModeId } from './types';
import { AppProvider } from './store/useAppStore';
import { OnboardingModal } from './components/OnboardingModal';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { PeriodicTableView } from './components/PeriodicTableView';
import { LearnView } from './components/LearnView';
import { GamesView } from './components/GamesView';
import { ReviewView } from './components/ReviewView';
import { StatsView } from './components/StatsView';
import { SettingsView } from './components/SettingsView';

const AppContent: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>('dashboard');
  const [pendingGameMode, setPendingGameMode] = useState<GameModeId | null>(null);
  const [pendingScope, setPendingScope] = useState<'all' | 'basic' | 'intermediate' | 'errors'>('all');

  const handleStartGame = (mode: GameModeId, scope: 'all' | 'errors' = 'all') => {
    setPendingScope(scope);
    setPendingGameMode(mode);
    setRoute('games');
  };

  return (
    <>
      <OnboardingModal />
      <Layout
        currentRoute={route}
        onNavigate={(r) => {
          setPendingGameMode(null);
          setPendingScope('all');
          setRoute(r);
        }}
      >
        {route === 'dashboard' && (
          <Dashboard
            onNavigate={setRoute}
            onStartGame={(m) => handleStartGame(m, 'all')}
          />
        )}
        {route === 'table' && <PeriodicTableView />}
        {route === 'learn' && <LearnView />}
        {route === 'games' && (
          <GamesView
            initialMode={pendingGameMode}
            initialScope={pendingScope}
            onClearInitial={() => {
              setPendingGameMode(null);
              setPendingScope('all');
            }}
            onBackHome={() => setRoute('dashboard')}
          />
        )}
        {route === 'review' && (
          <ReviewView onStartErrorPractice={() => handleStartGame('what-element', 'errors')} />
        )}
        {route === 'stats' && <StatsView />}
        {route === 'settings' && <SettingsView />}
      </Layout>
    </>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
