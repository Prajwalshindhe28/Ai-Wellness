


import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import Dashboard from './components/Dashboard';
import Interventions from './components/Interventions';
import Gamification from './components/Gamification';
import Tools from './components/Tools';
import RealtimeStress from './components/RealtimeStress';
import AuthPage from './components/AuthPage';
import AIAgent from './components/AIAgent';
import PeerSupport from './components/PeerSupport';
import Settings from './components/Settings';
import AdminDashboard from './components/AdminDashboard'; // Import the new component
import { useStressData } from './hooks/useStressData';
import { useChatHistory } from './hooks/useChatHistory';
import { useChatSettings } from './hooks/useChatSettings';
import { useRealtimeStress } from './hooks/useRealtimeStress';
import { useReminders } from './hooks/useReminders';
import { LayoutDashboard, MessageSquare, HeartPulse, Trophy, Shield, LogOut, Waves, BrainCircuit, Sparkles, Sun, Moon, FlaskConical, Users, SlidersHorizontal, Briefcase } from 'lucide-react';
import { type View } from './types';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const stressDataHook = useStressData();
  const chatHistoryHook = useChatHistory();
  const chatSettingsHook = useChatSettings();
  const realtimeStressHook = useRealtimeStress();
  const remindersHook = useReminders();


  useEffect(() => {
    const token = localStorage.getItem('auraAuthToken');
    if (token) {
      setIsAuthenticated(true);
    }
    const savedTheme = localStorage.getItem('auraTheme') as 'dark' | 'light' | null;
    if (savedTheme) {
        setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
        setTheme('light');
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('auraTheme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleLogin = () => {
    localStorage.setItem('auraAuthToken', 'dummy-auth-token');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('auraAuthToken');
    setIsAuthenticated(false);
    setActiveView('chat');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <HeartPulse className="h-12 w-12 text-primary animate-pulse" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage onLoginSuccess={handleLogin} />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'chat':
        return <ChatInterface stressDataHook={stressDataHook} chatHistoryHook={chatHistoryHook} chatSettingsHook={chatSettingsHook} />;
      case 'dashboard':
        return <Dashboard stressDataHook={stressDataHook} realtimeStressHook={realtimeStressHook} />;
      case 'interventions':
        return <Interventions />;
      case 'live':
        return <RealtimeStress realtimeStressHook={realtimeStressHook} />;
      case 'agent':
        return <AIAgent />;
      case 'peerSupport':
        return <PeerSupport />;
      case 'gamification':
        return <Gamification stressDataHook={stressDataHook} />;
      case 'tools':
        return <Tools stressDataHook={stressDataHook} />;
      case 'settings':
        return <Settings chatHistoryHook={chatHistoryHook} chatSettingsHook={chatSettingsHook} remindersHook={remindersHook} setActiveView={setActiveView} />;
      case 'admin':
        return <AdminDashboard />;
      case 'privacy':
        return <PrivacyView />;
      default:
        return <Dashboard stressDataHook={stressDataHook} realtimeStressHook={realtimeStressHook} />;
    }
  };

  const NavItem = ({ view, icon: Icon, label }: { view: View; icon: React.ElementType; label: string }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`group flex flex-col sm:flex-row items-center justify-center sm:justify-start w-full sm:w-auto text-sm sm:text-base px-3 py-2 rounded-lg transition-all duration-200 ${
        activeView === view
          ? 'bg-primary text-primary-foreground shadow-lg'
          : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
      }`}
      aria-current={activeView === view ? 'page' : undefined}
    >
      <Icon className={`h-6 w-6 sm:h-5 sm:w-5 mb-1 sm:mb-0 sm:mr-3 transition-colors duration-200 ${activeView === view ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'}`} />
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden text-xs">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col sm:flex-row h-screen bg-background font-sans text-foreground">
      {/* Sidebar Navigation for Desktop */}
      <aside className="hidden sm:flex flex-col w-64 bg-card p-4 border-r border-border">
        <div className="flex items-center mb-10">
          <HeartPulse className="h-8 w-8 text-primary" />
          <h1 className="text-xl font-bold ml-2">Aura Wellness</h1>
        </div>
        <nav className="flex flex-col space-y-2">
          <NavItem view="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem view="live" icon={Waves} label="Live Meter" />
          <NavItem view="agent" icon={FlaskConical} label="AI Agent" />
          <NavItem view="peerSupport" icon={Users} label="Peer Support"/>
          <NavItem view="gamification" icon={Trophy} label="Wellness" />
          <NavItem view="chat" icon={MessageSquare} label="Chat" />
          <NavItem view="interventions" icon={Sparkles} label="Interventions" />
          <NavItem view="tools" icon={BrainCircuit} label="Tools" />
          <NavItem view="settings" icon={SlidersHorizontal} label="Settings" />
          <NavItem view="privacy" icon={Shield} label="Privacy" />
          <div className="pt-2 mt-2 border-t border-border">
            <NavItem view="admin" icon={Briefcase} label="Admin View" />
          </div>
        </nav>
        <div className="mt-auto space-y-2">
           <button 
              onClick={toggleTheme} 
              className="flex items-center w-full px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon className="h-5 w-5 mr-3" /> : <Sun className="h-5 w-5 mr-3" />}
            <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
          <button 
              onClick={handleLogout} 
              className="flex items-center w-full px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              aria-label="Logout"
          >
            <LogOut className="h-5 w-5 mr-3" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="sm:hidden flex items-center justify-between p-4 bg-card border-b border-border">
           <div className="flex items-center">
             <HeartPulse className="h-8 w-8 text-primary" />
             <h1 className="text-xl font-bold ml-2">Aura</h1>
           </div>
           <div className="flex items-center gap-2">
             <button 
                onClick={toggleTheme} 
                className="p-2 rounded-full text-muted-foreground hover:bg-secondary"
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
               {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
             </button>
             <button 
                onClick={handleLogout} 
                className="p-2 rounded-full text-muted-foreground hover:bg-secondary"
                aria-label="Logout"
              >
               <LogOut className="h-5 w-5" />
             </button>
           </div>
        </header>
        
        <main className="flex-1 overflow-y-auto p-2 sm:p-6">
          {renderView()}
        </main>
      </div>

      {/* Bottom navigation for mobile */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border p-1 grid grid-cols-5">
        <NavItem view="dashboard" icon={LayoutDashboard} label="Stats" />
        <NavItem view="chat" icon={MessageSquare} label="Chat" />
        <NavItem view="peerSupport" icon={Users} label="Peers" />
        <NavItem view="gamification" icon={Trophy} label="Wellness" />
        <NavItem view="settings" icon={SlidersHorizontal} label="More" />
      </nav>
      <div className="sm:hidden h-16"></div>
    </div>
  );
};

const PrivacyView: React.FC = () => (
    <div className="glass-card h-full rounded-2xl p-6 max-w-4xl mx-auto animate-fadeIn">
        <h2 className="text-3xl font-bold mb-4 flex items-center">
            <Shield className="h-8 w-8 text-primary mr-3"/>
            Privacy & Security
        </h2>
        <div className="space-y-6 text-muted-foreground">
            <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Our Commitment to Your Privacy</h3>
                <p>We understand the sensitive nature of your data. Aura is built on a foundation of trust and security, ensuring your personal and wellness information is always protected. While this is a demo application, we follow privacy-best-practices.</p>
            </div>
            <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">How Your Data is Handled</h3>
                <ul className="list-disc list-inside space-y-2">
                    <li><span className="font-semibold text-primary">Local Storage for Demo:</span> To provide a seamless experience without a backend, this demo application uses your device's local storage for session management, chat history, and wellness data.</li>
                    <li><span className="font-semibold text-primary">Anonymized API Calls:</span> When we communicate with the AI model, we only send the current conversation context. We do not send your name, email, or other personal identifiers.</li>
                    <li><span className="font-semibold text-primary">Data Control:</span> You have full control over your data. You can clear your chat history in the Settings page, and clear all application data from your browser's developer tools (Application &gt; Local Storage).</li>
                </ul>
            </div>
             <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Your Anonymized Data View</h3>
                <p className="mb-4">Below is an example of how your data looks. It's structured data without personal identifiers, used only for generating insights on your local device.</p>
                <div className="bg-secondary p-4 rounded-lg text-sm overflow-x-auto">
                    <pre><code className="text-emerald-500">{`[
  { "type": "STRESS_LOG", "level": 3, "timestamp": "..." },
  { "type": "SLEEP_LOG", "hours": 4, "timestamp": "..." },
  { "type": "EVENT_LOG", "description": "Handled 2 emergencies", "timestamp": "..." }
]`}</code></pre>
                </div>
            </div>
        </div>
    </div>
);

// FIX: Add default export for the App component.
export default App;