import React, { useState, useEffect } from 'react';
import { Settings, THEMES, LANGUAGES, Language, Theme, TRANSLATIONS } from '../types';

interface SettingsPanelProps {
  settings: Settings;
  onUpdate: (newSettings: Settings) => void;
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onUpdate, onClose }) => {
  const t = TRANSLATIONS[settings.language];
  const themeStyles = THEMES[settings.theme];
  
  const [code, setCode] = useState('');
  const [prefName, setPrefName] = useState(settings.preferredName);

  useEffect(() => {
    if (code === '12345') {
        onUpdate({ ...settings, creativeMode: true });
    }
  }, [code, settings, onUpdate]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPrefName(e.target.value);
    onUpdate({ ...settings, preferredName: e.target.value });
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className={`w-full max-w-2xl ${themeStyles.bg} border border-gray-600 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]`}>
        
        {/* Header */}
        <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-black/20">
          <h2 className={`text-2xl font-bold ${themeStyles.text} flex items-center gap-2`}>
            <i className="fas fa-sliders-h"></i> {t.settings}
          </h2>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:bg-red-500/50 transition-all">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
            
            {/* Identity Section */}
            <div className="bg-gray-800/50 p-5 rounded-2xl border border-gray-700">
                <h3 className="text-gray-300 font-bold mb-4 flex items-center gap-2">
                    <i className="fas fa-id-card"></i> Identity
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-gray-400 text-xs font-bold mb-2 uppercase">{t.prefName}</label>
                        <input 
                            type="text" 
                            value={prefName} 
                            onChange={handleNameChange}
                            placeholder="e.g. Iyed"
                            className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>
                     <div>
                        <label className="block text-gray-400 text-xs font-bold mb-2 uppercase">{t.activationCode}</label>
                        <input 
                            type="password" 
                            value={code} 
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="*****"
                            className={`w-full bg-gray-900 border rounded-lg p-3 text-white focus:ring-2 outline-none ${settings.creativeMode ? 'border-green-500 ring-1 ring-green-500' : 'border-gray-600 focus:ring-blue-500'}`}
                        />
                        <div className="mt-2 text-xs flex items-center gap-2">
                            <span>{t.creativeMode}:</span>
                            <span className={`font-bold ${settings.creativeMode ? 'text-green-400' : 'text-gray-500'}`}>
                                {settings.creativeMode ? t.active : t.inactive}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Language Selection */}
            <div>
                <label className="block text-gray-400 text-sm font-bold mb-3 uppercase tracking-wider">{t.language}</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {(Object.keys(LANGUAGES) as Language[]).map((lang) => (
                        <button
                            key={lang}
                            onClick={() => onUpdate({ ...settings, language: lang })}
                            className={`p-3 rounded-xl text-sm border font-medium transition-all transform hover:scale-105 ${settings.language === lang ? `${themeStyles.primary} text-white border-transparent shadow-lg` : 'bg-gray-800 border-gray-600 text-gray-300 hover:border-gray-400'}`}
                        >
                            {LANGUAGES[lang]}
                        </button>
                    ))}
                </div>
            </div>

            {/* Theme Selection */}
            <div>
                <label className="block text-gray-400 text-sm font-bold mb-3 uppercase tracking-wider">{t.theme}</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Object.keys(THEMES) as Theme[]).map((themeKey) => (
                        <button
                            key={themeKey}
                            onClick={() => onUpdate({ ...settings, theme: themeKey })}
                            className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${settings.theme === themeKey ? 'border-blue-500 bg-gray-800 ring-1 ring-blue-500' : 'border-gray-700 bg-gray-900/50 hover:bg-gray-800'}`}
                        >
                            <div className={`w-10 h-10 rounded-full ${THEMES[themeKey].bg} border border-gray-600 flex items-center justify-center shadow-inner`}>
                                <div className={`w-5 h-5 rounded-full ${THEMES[themeKey].primary}`}></div>
                            </div>
                            <span className="text-gray-200 font-medium text-lg">{THEMES[themeKey].name}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* Footer with Explicit Save Button */}
        <div className="p-4 bg-gray-900/90 border-t border-gray-700 flex justify-center">
            <button 
                onClick={onClose}
                className={`w-full md:w-auto px-12 py-3 rounded-xl font-bold text-lg shadow-xl transition-all hover:scale-105 active:scale-95 ${themeStyles.primary} text-white`}
            >
                {t.saveExit}
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
