import React, { useState, useEffect } from 'react';
import { Settings, THEMES, TRANSLATIONS, Feedback } from '../types';

interface FeedbackBoardProps {
  settings: Settings;
  username: string;
}

const FeedbackBoard: React.FC<FeedbackBoardProps> = ({ settings, username }) => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [newFeedback, setNewFeedback] = useState('');
  const [rating, setRating] = useState(5);
  
  const t = TRANSLATIONS[settings.language];
  const themeStyles = THEMES[settings.theme];

  // Load feedback from shared global storage
  useEffect(() => {
    const saved = localStorage.getItem('ai_tounsi_global_feedback');
    if (saved) {
      setFeedbacks(JSON.parse(saved));
    }
  }, []);

  const handleSubmit = () => {
    if (!newFeedback.trim()) return;

    const feedbackItem: Feedback = {
      id: Date.now().toString(),
      username: username,
      text: newFeedback,
      rating: rating,
      date: Date.now()
    };

    const updated = [feedbackItem, ...feedbacks];
    setFeedbacks(updated);
    localStorage.setItem('ai_tounsi_global_feedback', JSON.stringify(updated));
    setNewFeedback('');
  };

  return (
    <div className={`h-full flex flex-col ${themeStyles.bg} text-white`}>
      <div className="p-6 border-b border-gray-700 bg-gray-900/50 backdrop-blur-sm">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <i className="fas fa-comments text-blue-400"></i>
          {t.feedback}
        </h2>
        <p className="text-gray-400 text-sm mt-1">{t.feedbackTitle}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        {/* Input Section */}
        <div className="max-w-3xl mx-auto mb-10 bg-gray-800/60 p-6 rounded-2xl border border-gray-700 shadow-xl">
            <h3 className="text-lg font-bold mb-4">{t.leaveFeedback}</h3>
            <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5].map(star => (
                    <button 
                        key={star} 
                        onClick={() => setRating(star)}
                        className={`text-2xl transition-transform hover:scale-110 ${star <= rating ? 'text-yellow-400' : 'text-gray-600'}`}
                    >
                        ★
                    </button>
                ))}
            </div>
            <textarea
                value={newFeedback}
                onChange={(e) => setNewFeedback(e.target.value)}
                placeholder={t.placeholder}
                className="w-full bg-gray-900/50 border border-gray-600 rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none h-32 mb-4"
            />
            <button 
                onClick={handleSubmit}
                className={`w-full py-3 rounded-xl font-bold shadow-lg transition-all transform hover:scale-[1.02] ${themeStyles.primary}`}
            >
                {t.submit}
            </button>
        </div>

        {/* List Section */}
        <div className="max-w-3xl mx-auto space-y-4">
            {feedbacks.length === 0 && (
                <div className="text-center text-gray-500 py-10">
                    <i className="fas fa-comment-slash text-4xl mb-3 opacity-50"></i>
                    <p>{t.noFeedback}</p>
                </div>
            )}
            {feedbacks.map(fb => (
                <div key={fb.id} className="bg-gray-800/40 p-5 rounded-xl border border-gray-700/50 hover:border-gray-600 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold">
                                {fb.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h4 className="font-bold text-sm text-gray-200">{fb.username}</h4>
                                <span className="text-xs text-gray-500">{new Date(fb.date).toLocaleDateString()}</span>
                            </div>
                        </div>
                        <div className="flex text-yellow-400 text-sm">
                            {Array(fb.rating).fill('★').join('')}
                        </div>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed">{fb.text}</p>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default FeedbackBoard;
