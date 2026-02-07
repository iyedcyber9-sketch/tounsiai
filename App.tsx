import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import ChatInterface from './components/ChatInterface';
import BuildStudio from './components/BuildStudio';
import FeedbackBoard from './components/FeedbackBoard';
import SettingsPanel from './components/SettingsPanel';
import LiveInterface from './components/LiveInterface';
import { Settings, THEMES, TRANSLATIONS } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<{name: string, isAuth: boolean}>({ name: '', isAuth: false });
  const [currentView, setCurrentView] = useState<'chat' | 'build' | 'feedback' | 'live'>('chat');
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    theme: 'default',
    language: 'ar', // Default to Arabic for RTL experience
    preferredName: '',
    creativeMode: false
  });

  const handleLogin = (username: string) => {
    setUser({ name: username, isAuth: true });
    if (!settings.preferredName) {
        setSettings(prev => ({ ...prev, preferredName: username }));
    }
  };

  const handleLogout = () => {
    setUser({ name: '', isAuth: false });
  };

  // RTL Logic
  const isRTL = settings.language === 'ar' || settings.language === 'tn';
  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = settings.language;
  }, [isRTL, settings.language]);

  const themeStyles = THEMES[settings.theme];
  const t = TRANSLATIONS[settings.language];

  if (!user.isAuth) {
    return <Auth onLogin={handleLogin} language={settings.language} />;
  }

  return (
    <div className={`flex h-screen w-screen overflow-hidden ${themeStyles.bg} ${themeStyles.text} font-sans ${isRTL ? 'font-arabic' : ''}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Sidebar Navigation */}
      <aside className={`w-20 md:w-64 flex-shrink-0 flex flex-col border-r border-gray-700/50 bg-opacity-20 backdrop-blur-md transition-all`}>
        <div className="p-4 md:p-6 flex items-center justify-center md:justify-start gap-3 border-b border-gray-700/50">
           <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-lg transform hover:rotate-12 transition-transform">
             <i className="fas fa-brain text-white text-lg"></i>
           </div>
           <h1 className="hidden md:block font-bold text-xl tracking-tight font-arabic">AI Tounsi</h1>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-4">
          <button 
            onClick={() => setCurrentView('chat')}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${currentView === 'chat' ? `${themeStyles.primary} text-white shadow-lg` : 'hover:bg-gray-800 text-gray-400'}`}
          >
            <i className="fas fa-comments text-lg w-6 text-center"></i>
            <span className="hidden md:block font-medium">{t.chat}</span>
          </button>
          
          <button 
            onClick={() => setCurrentView('live')}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${currentView === 'live' ? 'bg-red-600 text-white shadow-lg animate-pulse' : 'hover:bg-gray-800 text-gray-400'}`}
          >
            <i className="fas fa-video text-lg w-6 text-center"></i>
            <span className="hidden md:block font-medium">{t.live}</span>
          </button>

          <button 
            onClick={() => setCurrentView('build')}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${currentView === 'build' ? `${themeStyles.primary} text-white shadow-lg` : 'hover:bg-gray-800 text-gray-400'}`}
          >
            <i className="fas fa-hammer text-lg w-6 text-center"></i>
            <span className="hidden md:block font-medium">{t.buildStudio}</span>
          </button>

          <button 
            onClick={() => setCurrentView('feedback')}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${currentView === 'feedback' ? `${themeStyles.primary} text-white shadow-lg` : 'hover:bg-gray-800 text-gray-400'}`}
          >
            <i className="fas fa-bullhorn text-lg w-6 text-center"></i>
            <span className="hidden md:block font-medium">{t.feedback}</span>
          </button>
        </nav>

        <div className="p-4 border-t border-gray-700/50 space-y-2">
            <button 
                onClick={() => setShowSettings(true)}
                className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-gray-800 text-gray-400 transition-all"
            >
                <i className="fas fa-cog text-lg w-6 text-center"></i>
                <span className="hidden md:block font-medium">{t.settings}</span>
            </button>
            <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-red-900/30 text-red-400 transition-all"
            >
                <i className="fas fa-sign-out-alt text-lg w-6 text-center"></i>
                <span className="hidden md:block font-medium">{t.logout}</span>
            </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden flex flex-col">
        {currentView === 'chat' ? (
          <ChatInterface settings={settings} username={user.name} />
        ) : currentView === 'live' ? (
          <LiveInterface settings={settings} username={user.name} />
        ) : currentView === 'build' ? (
          <BuildStudio settings={settings} />
        ) : (
          <FeedbackBoard settings={settings} username={user.name} />
        )}
      </main>

      {/* Modals */}
      {showSettings && (
        <SettingsPanel 
            settings={settings} 
            onUpdate={setSettings} 
            onClose={() => setShowSettings(false)} 
        />
      )}
    </div>
  );
};

export default App;
