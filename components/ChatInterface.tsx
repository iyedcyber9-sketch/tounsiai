import React, { useState, useRef, useEffect } from 'react';
import { Message, THEMES, Settings, TRANSLATIONS, ChatSession, Attachment } from '../types';
import { generateTextResponse, generateImage } from '../services/gemini';
import { marked } from 'marked';

interface ChatInterfaceProps {
  settings: Settings;
  username: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ settings, username }) => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [mode, setMode] = useState<'chat' | 'image'>('chat');
  const [showHistory, setShowHistory] = useState(false);
  
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[settings.language];
  const themeStyles = THEMES[settings.theme];
  
  // RTL check
  const isRTL = settings.language === 'ar' || settings.language === 'tn';

  useEffect(() => {
    const storageKey = `ai_tounsi_sessions_${username}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      setSessions(parsed);
      if (parsed.length > 0) {
        setCurrentSessionId(parsed[0].id);
      } else {
        createNewSession(true);
      }
    } else {
      setSessions([]);
      createNewSession(true);
    }
  }, [username]); 

  useEffect(() => {
    if (sessions.length > 0) {
      const storageKey = `ai_tounsi_sessions_${username}`;
      localStorage.setItem(storageKey, JSON.stringify(sessions));
    }
  }, [sessions, username]);

  const createNewSession = (reset: boolean = false) => {
    const newId = Date.now().toString();
    const newSession: ChatSession = {
      id: newId,
      title: `${t.newChat} ${reset ? 1 : sessions.length + 1}`,
      messages: [{
        id: 'init',
        role: 'model',
        content: `${t.welcome} ${settings.preferredName || username}. ${t.placeholder}`,
        type: 'text',
        timestamp: Date.now()
      }],
      lastModified: Date.now()
    };
    if (reset) {
        setSessions([newSession]);
    } else {
        setSessions(prev => [newSession, ...prev]);
    }
    setCurrentSessionId(newId);
    if (window.innerWidth < 768) setShowHistory(false);
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newSessions = sessions.filter(s => s.id !== id);
    setSessions(newSessions);
    if (currentSessionId === id) {
        if (newSessions.length > 0) setCurrentSessionId(newSessions[0].id);
        else createNewSession();
    }
    const storageKey = `ai_tounsi_sessions_${username}`;
    localStorage.setItem(storageKey, JSON.stringify(newSessions));
  };

  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];
  const messages = currentSession?.messages || [];

  const updateCurrentSessionMessages = (newMessages: Message[]) => {
    setSessions(prev => prev.map(s => {
      if (s.id === currentSessionId) {
        let title = s.title;
        if (s.title.startsWith(t.newChat) && newMessages.length > 1) {
            const firstUserMsg = newMessages.find(m => m.role === 'user');
            if (firstUserMsg) {
                const text = firstUserMsg.content || (firstUserMsg.attachments?.length ? 'Attachment...' : 'New Chat');
                title = text.slice(0, 20) + (text.length > 20 ? '...' : '');
            }
        }
        return { ...s, messages: newMessages, title, lastModified: Date.now() };
      }
      return s;
    }));
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentSessionId, isTyping]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                const type = file.type.startsWith('image/') ? 'image' : 'file';
                setAttachments(prev => [...prev, {
                    type,
                    mimeType: file.type,
                    data: reader.result as string,
                    name: file.name
                }]);
            }
        };
        reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const toggleRecording = async () => {
    if (isRecording) {
        mediaRecorderRef.current?.stop();
        setIsRecording(false);
    } else {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];
            
            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
                const reader = new FileReader();
                reader.onloadend = () => {
                    if (typeof reader.result === 'string') {
                        setAttachments(prev => [...prev, {
                            type: 'audio',
                            mimeType: 'audio/mp3', 
                            data: reader.result as string,
                            name: 'Voice Message'
                        }]);
                    }
                };
                reader.readAsDataURL(audioBlob);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Could not access microphone.");
        }
    }
  };

  const speakText = (text: string) => {
    if (isSpeaking) {
        synthRef.current.cancel();
        setIsSpeaking(false);
        return;
    }
    const cleanText = text.replace(/[*#`]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    if (settings.language === 'ar' || settings.language === 'tn') utterance.lang = 'ar-SA';
    else if (settings.language === 'fr') utterance.lang = 'fr-FR';
    else utterance.lang = 'en-US';

    utterance.onend = () => setIsSpeaking(false);
    
    setIsSpeaking(true);
    synthRef.current.speak(utterance);
  };

  const handleSend = async () => {
    if (!input.trim() && attachments.length === 0) return;

    const currentAttachments = [...attachments];
    setAttachments([]); 
    
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      type: 'text',
      timestamp: Date.now(),
      attachments: currentAttachments
    };

    const updatedMessages = [...messages, userMsg];
    updateCurrentSessionMessages(updatedMessages);
    setInput('');
    setIsTyping(true);

    try {
      if (mode === 'image') {
        const imageUrl = await generateImage(userMsg.content);
        const botMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: imageUrl ? 'Here is your generated image:' : 'Failed to generate image.',
          type: 'image',
          imageUrl: imageUrl || undefined,
          timestamp: Date.now()
        };
        updateCurrentSessionMessages([...updatedMessages, botMsg]);
      } else {
        const history = messages.slice(-5).map(m => `${m.role}: ${m.content}`).join('\n');
        
        const textResponse = await generateTextResponse(
            history, 
            userMsg.content, 
            settings,
            currentAttachments
        );
        
        const botMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: textResponse,
          type: 'text',
          timestamp: Date.now()
        };
        updateCurrentSessionMessages([...updatedMessages, botMsg]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderMessageContent = (content: string) => {
    try {
      const html = marked.parse(content);
      return { __html: html };
    } catch (e) {
      return { __html: content };
    }
  };

  return (
    <div className={`flex h-full relative ${themeStyles.bg} ${themeStyles.text} transition-colors duration-500 overflow-hidden`}>
      
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileUpload}
        className="hidden"
        accept="image/*,application/pdf"
      />

      {/* History Sidebar */}
      <div className={`absolute inset-y-0 start-0 w-64 bg-black/40 backdrop-blur-xl border-e border-gray-700/50 transform transition-transform duration-300 z-20 ${showHistory ? 'translate-x-0' : (isRTL ? 'translate-x-full' : '-translate-x-full')} md:relative md:translate-x-0`}>
        <div className="p-4 flex flex-col h-full">
            <button 
                onClick={() => createNewSession(false)}
                className={`w-full py-3 mb-4 rounded-xl flex items-center justify-center gap-2 font-bold shadow-lg transition-all ${themeStyles.primary} text-white hover:opacity-90`}
            >
                <i className="fas fa-plus"></i> {t.newChat}
            </button>
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
                {sessions.length === 0 && <p className="text-gray-500 text-center text-sm mt-4">{t.noHistory}</p>}
                {sessions.map(session => (
                    <div 
                        key={session.id}
                        onClick={() => { setCurrentSessionId(session.id); if(window.innerWidth < 768) setShowHistory(false); }}
                        className={`group p-3 rounded-lg cursor-pointer flex justify-between items-center transition-all ${currentSessionId === session.id ? 'bg-gray-700/60 border border-gray-600' : 'hover:bg-gray-800/40 border border-transparent'}`}
                    >
                        <div className="flex items-center gap-3 overflow-hidden">
                            <i className="fas fa-message text-gray-400 text-xs"></i>
                            <span className="text-sm truncate w-32 text-gray-200">{session.title}</span>
                        </div>
                        <button 
                            onClick={(e) => deleteSession(e, session.id)}
                            className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-opacity"
                        >
                            <i className="fas fa-trash text-xs"></i>
                        </button>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full relative w-full">
        {/* Header */}
        <div className={`p-4 border-b border-gray-700/50 flex justify-between items-center bg-gray-900/30 backdrop-blur-md sticky top-0 z-10`}>
            <div className="flex items-center gap-3">
                <button onClick={() => setShowHistory(!showHistory)} className="md:hidden text-gray-300 hover:text-white">
                    <i className="fas fa-bars text-xl"></i>
                </button>
                <div className={`w-10 h-10 rounded-full ${themeStyles.primary} flex items-center justify-center text-white font-bold`}>
                    AI
                </div>
                <div>
                    <h2 className="font-bold text-lg font-arabic">AI Tounsi</h2>
                    {settings.creativeMode && <span className="text-xs text-green-400 font-bold tracking-wider">GOD MODE ACTIVATED</span>}
                </div>
            </div>
            <div className="flex gap-2 bg-gray-800/50 p-1 rounded-lg">
                <button 
                    onClick={() => setMode('chat')}
                    className={`px-3 py-1 rounded-md text-sm transition-all ${mode === 'chat' ? themeStyles.primary + ' text-white' : 'hover:bg-gray-700'}`}
                >
                    <i className="fas fa-comment-alt mx-2"></i> {t.chat}
                </button>
                <button 
                    onClick={() => setMode('image')}
                    className={`px-3 py-1 rounded-md text-sm transition-all ${mode === 'image' ? themeStyles.primary + ' text-white' : 'hover:bg-gray-700'}`}
                >
                    <i className="fas fa-image mx-2"></i> {t.imageGen}
                </button>
            </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] lg:max-w-[70%] rounded-2xl p-4 shadow-lg transform transition-all duration-300 animate-fadeIn relative text-start
                ${msg.role === 'user' 
                    ? `${themeStyles.primary} text-white ${isRTL ? 'rounded-br-2xl rounded-bl-none' : 'rounded-br-none rounded-bl-2xl'}` 
                    : `bg-gray-800/90 backdrop-blur-sm border border-gray-700 ${isRTL ? 'rounded-bl-2xl rounded-br-none' : 'rounded-bl-none rounded-br-2xl'}`
                }`}
                >
                {/* Display Attachments if any */}
                {msg.attachments && msg.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {msg.attachments.map((att, idx) => (
                            <div key={idx} className="bg-black/20 p-2 rounded-lg flex items-center gap-2 border border-white/10">
                                {att.type === 'image' && <img src={att.data} alt="att" className="w-12 h-12 rounded object-cover" />}
                                {att.type === 'audio' && <i className="fas fa-microphone text-yellow-400"></i>}
                                {att.type === 'file' && <i className="fas fa-file-pdf text-red-400"></i>}
                                <span className="text-xs truncate max-w-[100px]">{att.name || 'Attachment'}</span>
                            </div>
                        ))}
                    </div>
                )}

                {msg.type === 'image' && msg.imageUrl ? (
                    <div className="space-y-2">
                        <p className="text-sm opacity-80 mb-2">{msg.content}</p>
                        <img src={msg.imageUrl} alt="Generated" className="rounded-lg w-full h-auto shadow-md border border-white/10" />
                        <a href={msg.imageUrl} download="ai_tounsi_gen.png" className="block text-center text-xs underline mt-1 opacity-70 hover:opacity-100">Download</a>
                    </div>
                ) : (
                    <div 
                        className={`prose prose-invert max-w-none text-sm md:text-base font-sans leading-relaxed break-words ${isRTL ? 'font-arabic text-right' : 'text-left'}`}
                        dir={isRTL ? 'rtl' : 'ltr'}
                        dangerouslySetInnerHTML={renderMessageContent(msg.content)} 
                    />
                )}
                
                {/* Footer and TTS */}
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10">
                    <div className="text-[10px] opacity-50">
                        {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                    {msg.role === 'model' && msg.type === 'text' && (
                        <button 
                            onClick={() => speakText(msg.content)}
                            className="text-gray-400 hover:text-white transition-colors"
                            title={t.readAloud}
                        >
                            <i className={`fas ${isSpeaking ? 'fa-stop-circle text-red-400' : 'fa-volume-up'}`}></i>
                        </button>
                    )}
                </div>
                </div>
            </div>
            ))}
            {isTyping && (
            <div className="flex justify-start">
                <div className="bg-gray-800/80 p-4 rounded-2xl rounded-bl-none border border-gray-700 flex items-center gap-2">
                <span className="text-xs text-gray-400">{t.generating}</span>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                </div>
            </div>
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Attachment Preview Area (Input) */}
        {attachments.length > 0 && (
            <div className="px-4 py-2 bg-gray-900/80 backdrop-blur border-t border-gray-700 flex gap-2 overflow-x-auto">
                {attachments.map((att, idx) => (
                    <div key={idx} className="relative bg-gray-800 p-2 rounded-lg border border-gray-600 flex items-center gap-2 min-w-[120px]">
                        {att.type === 'image' && <img src={att.data} alt="preview" className="w-8 h-8 rounded object-cover" />}
                        {att.type === 'audio' && <i className="fas fa-volume-up text-yellow-400"></i>}
                        {att.type === 'file' && <i className="fas fa-file-pdf text-red-400"></i>}
                        <span className="text-xs truncate max-w-[80px]">{att.name || 'File'}</span>
                        <button onClick={() => removeAttachment(idx)} className="absolute -top-1 -right-1 bg-red-500 rounded-full w-4 h-4 flex items-center justify-center text-[10px] text-white">
                            <i className="fas fa-times"></i>
                        </button>
                    </div>
                ))}
            </div>
        )}

        {/* Input Area */}
        <div className="p-4 bg-gray-900/50 backdrop-blur-md border-t border-gray-700/50">
            <div className="relative flex items-end gap-2 max-w-4xl mx-auto">
                {/* Tools */}
                <div className="flex gap-2 mb-2">
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-10 h-10 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center transition-colors"
                        title={t.uploadFile}
                    >
                        <i className="fas fa-paperclip"></i>
                    </button>
                    <button 
                        onClick={toggleRecording}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-red-600 text-white animate-pulse' : 'bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white'}`}
                        title="Record Voice"
                    >
                        <i className={`fas ${isRecording ? 'fa-stop' : 'fa-microphone'}`}></i>
                    </button>
                </div>

                <div className="relative flex-1 bg-gray-800 border border-gray-600 rounded-2xl focus-within:ring-2 focus-within:ring-blue-500 transition-all overflow-hidden shadow-inner">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={isRecording ? t.recording : (mode === 'image' ? "Describe the image..." : t.placeholder)}
                        className={`w-full bg-transparent text-white p-4 max-h-32 focus:outline-none resize-none custom-scrollbar ${isRTL ? 'text-right font-arabic' : 'text-left'}`}
                        dir={isRTL ? 'rtl' : 'ltr'}
                        rows={1}
                        style={{ minHeight: '56px' }}
                    />
                </div>
                <button 
                    onClick={handleSend}
                    disabled={(!input.trim() && attachments.length === 0) || isTyping}
                    className={`h-14 w-14 rounded-full flex items-center justify-center shadow-lg transition-all transform hover:scale-105 active:scale-95 ${themeStyles.primary} disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    <i className={`fas fa-paper-plane text-white text-lg ${isTyping ? 'animate-pulse' : ''} ${isRTL ? 'rotate-180' : ''}`}></i>
                </button>
            </div>
            <p className="text-center text-xs text-gray-500 mt-2 font-arabic">
                AI Tounsi can make mistakes. Author: Iyed Harrabi.
            </p>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
