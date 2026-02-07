import React, { useState } from 'react';
import { Settings, THEMES, TRANSLATIONS } from '../types';
import { generateCode } from '../services/gemini';

interface BuildStudioProps {
  settings: Settings;
}

const BuildStudio: React.FC<BuildStudioProps> = ({ settings }) => {
  const [prompt, setPrompt] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const t = TRANSLATIONS[settings.language];
  const themeStyles = THEMES[settings.theme];

  const handleBuild = async () => {
    if (!prompt) return;
    setIsLoading(true);
    const generatedCode = await generateCode(prompt);
    setCode(generatedCode);
    setIsLoading(false);
  };

  return (
    <div className={`h-full flex flex-col ${themeStyles.bg} text-white`}>
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <i className="fas fa-hammer text-yellow-500"></i>
          Build Studio AI <span className="text-xs font-normal bg-gray-700 px-2 py-1 rounded text-gray-300">Beta</span>
        </h2>
        <p className="text-gray-400 text-sm mt-1">{t.codePlaceholder}</p>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Editor Side */}
        <div className="w-full lg:w-1/3 flex flex-col border-r border-gray-700 bg-gray-900/50">
          <div className="p-4 flex-1 overflow-y-auto">
             <div className="mb-4">
               <label className="block text-sm font-medium text-gray-300 mb-2">Prompt</label>
               <textarea 
                  className="w-full h-32 bg-gray-800 border border-gray-600 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                  placeholder="e.g., Create a calculator with a dark theme and neon buttons..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
               />
               <button 
                onClick={handleBuild}
                disabled={isLoading}
                className={`mt-3 w-full py-2 rounded-lg font-bold flex items-center justify-center gap-2 ${themeStyles.primary} hover:opacity-90 transition-opacity`}
               >
                 {isLoading ? <i className="fas fa-cog fa-spin"></i> : <i className="fas fa-play"></i>}
                 {t.runCode}
               </button>
             </div>

             {code && (
               <div className="mt-4 flex-1 flex flex-col h-[calc(100%-200px)]">
                 <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-300">Generated Code</label>
                    <button 
                        onClick={() => navigator.clipboard.writeText(code)} 
                        className="text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded"
                    >
                        Copy
                    </button>
                 </div>
                 <pre className="flex-1 bg-black p-4 rounded-lg overflow-auto text-xs font-mono text-green-400 border border-gray-800 custom-scrollbar">
                   {code}
                 </pre>
               </div>
             )}
          </div>
        </div>

        {/* Preview Side */}
        <div className="w-full lg:w-2/3 bg-white relative">
          <div className="absolute top-0 left-0 bg-gray-200 text-gray-800 px-3 py-1 text-xs font-bold rounded-br-lg z-10 border-b border-r border-gray-300">
            {t.preview}
          </div>
          {code ? (
            <iframe 
              title="Preview"
              srcDoc={code}
              className="w-full h-full border-none"
              sandbox="allow-scripts"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-100">
               <i className="fas fa-laptop-code text-6xl mb-4 opacity-30"></i>
               <p>Waiting for code generation...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BuildStudio;
