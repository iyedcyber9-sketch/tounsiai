import React, { useRef, useState, useEffect } from 'react';
import { Settings, TRANSLATIONS, THEMES } from '../types';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

interface LiveInterfaceProps {
  settings: Settings;
  username: string;
}

const LiveInterface: React.FC<LiveInterfaceProps> = ({ settings, username }) => {
  const t = TRANSLATIONS[settings.language];
  const themeStyles = THEMES[settings.theme];
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sessionRef = useRef<any>(null); // To hold the live session object
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Helper: Create blob from float32 audio data
  const createAudioBlob = (data: Float32Array) => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        // Clamp values
        const s = Math.max(-1, Math.min(1, data[i]));
        int16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    // Simple basic encoding for demo; strictly speaking, we want raw PCM usually, 
    // but the library example creates a specific structure.
    // Based on SDK instructions, we need to send base64 wrapped in a specific object.
    // However, we construct a JSON payload or use the session method.
    // The instructions say: session.sendRealtimeInput({ media: { mimeType: 'audio/pcm;rate=16000', data: base64 } })
    
    // Basic array buffer to string (binary) to base64
    let binary = '';
    const bytes = new Uint8Array(int16.buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  // Helper: Decode audio
  const decodeAudioData = async (base64: string, ctx: AudioContext) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    
    // Convert PCM (16-bit, 24kHz usually from Gemini) to AudioBuffer
    // Gemini output usually 24000Hz, 1 channel
    const dataInt16 = new Int16Array(bytes.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for(let i=0; i<dataInt16.length; i++){
        channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
  };

  const startSession = async () => {
    try {
      setIsConnecting(true);
      setError(null);
      
      const API_KEY = process.env.API_KEY || '';
      const ai = new GoogleGenAI({ apiKey: API_KEY });
      
      // Setup Audio
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = audioCtx;
      
      // Setup Video/Audio Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      // 1. Video Processing Loop
      const videoInterval = setInterval(async () => {
        if (!isConnected && !isConnecting) {
             clearInterval(videoInterval); 
             return; 
        }
        if (canvasRef.current && videoRef.current && sessionRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
                canvasRef.current.width = videoRef.current.videoWidth * 0.5; // Scale down for perf
                canvasRef.current.height = videoRef.current.videoHeight * 0.5;
                ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
                const base64 = canvasRef.current.toDataURL('image/jpeg', 0.6).split(',')[1];
                
                sessionRef.current.sendRealtimeInput({
                    media: { mimeType: 'image/jpeg', data: base64 }
                });
            }
        }
      }, 500); // 2fps is often enough for context, prevents rate limits

      // 2. Connect to Live API
      // Note: model must be the specific native-audio model
      const connectPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
            responseModalities: [Modality.AUDIO],
            systemInstruction: `You are AI Tounsi. User: ${username}. Language: ${settings.language}. Speak naturally, be concise. If language is 'tn', use Tunisian dialect.`,
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
            }
        },
        callbacks: {
            onopen: () => {
                setIsConnected(true);
                setIsConnecting(false);
                
                // Start Audio Input Processing
                // We need 16kHz for input usually
                const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                const source = inputCtx.createMediaStreamSource(stream);
                const processor = inputCtx.createScriptProcessor(4096, 1, 1);
                
                processor.onaudioprocess = (e) => {
                    const inputData = e.inputBuffer.getChannelData(0);
                    const base64Data = createAudioBlob(inputData);
                    if (sessionRef.current) {
                        sessionRef.current.sendRealtimeInput({
                            media: { mimeType: 'audio/pcm;rate=16000', data: base64Data }
                        });
                    }
                };
                
                source.connect(processor);
                processor.connect(inputCtx.destination);
                
                inputSourceRef.current = source;
                processorRef.current = processor;
            },
            onmessage: async (msg: LiveServerMessage) => {
                const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                if (audioData && audioContextRef.current) {
                    const buffer = await decodeAudioData(audioData, audioContextRef.current);
                    const source = audioContextRef.current.createBufferSource();
                    source.buffer = buffer;
                    source.connect(audioContextRef.current.destination);
                    
                    const now = audioContextRef.current.currentTime;
                    // basic scheduling
                    const start = Math.max(now, nextStartTimeRef.current);
                    source.start(start);
                    nextStartTimeRef.current = start + buffer.duration;
                    
                    sourcesRef.current.add(source);
                    source.onended = () => sourcesRef.current.delete(source);
                }
            },
            onclose: () => {
                cleanup();
            },
            onerror: (err) => {
                console.error(err);
                setError("Connection lost.");
                cleanup();
            }
        }
      });

      // Wait for session and store it ref
      const session = await connectPromise;
      sessionRef.current = session;

    } catch (err) {
      console.error(err);
      setError("Failed to access camera/mic or connect.");
      setIsConnecting(false);
    }
  };

  const cleanup = () => {
    setIsConnected(false);
    setIsConnecting(false);
    sessionRef.current = null;
    
    // Stop tracks
    if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(t => t.stop());
    }
    
    // Close Audio Contexts
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
    }
    if (inputSourceRef.current) {
        inputSourceRef.current.disconnect();
        inputSourceRef.current = null;
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    // Stop audio sources
    sourcesRef.current.forEach(s => {
        try { s.stop(); } catch(e){}
    });
    sourcesRef.current.clear();
  };

  useEffect(() => {
    return () => cleanup();
  }, []);

  return (
    <div className={`h-full flex flex-col items-center justify-center p-4 ${themeStyles.bg} relative overflow-hidden`}>
        {/* Main Video Container */}
        <div className="relative w-full max-w-4xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-gray-700">
            <video 
                ref={videoRef}
                className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
                muted
                playsInline
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Overlay UI */}
            <div className="absolute inset-0 flex flex-col justify-between p-6 bg-gradient-to-b from-black/50 via-transparent to-black/80">
                <div className="flex justify-between items-start">
                    <div className="bg-red-600/80 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-white flex items-center gap-2 animate-pulse">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                        LIVE
                    </div>
                    <div className="text-right">
                        <h2 className="text-white font-bold text-xl drop-shadow-md font-arabic">AI Tounsi</h2>
                        <p className="text-gray-300 text-sm">{username}</p>
                    </div>
                </div>

                <div className="flex flex-col items-center gap-4">
                    {/* Status Text */}
                    <div className="text-white font-medium drop-shadow-md">
                        {isConnecting ? t.liveConnecting : isConnected ? t.liveActive : ""}
                        {error && <span className="text-red-400 block">{error}</span>}
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-6">
                        {!isConnected ? (
                            <button 
                                onClick={startSession}
                                disabled={isConnecting}
                                className="w-16 h-16 rounded-full bg-green-600 hover:bg-green-500 flex items-center justify-center text-white shadow-lg transform hover:scale-110 transition-all"
                            >
                                <i className="fas fa-video text-2xl"></i>
                            </button>
                        ) : (
                            <button 
                                onClick={cleanup}
                                className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center text-white shadow-lg transform hover:scale-110 transition-all"
                            >
                                <i className="fas fa-phone-slash text-2xl"></i>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
        <p className="mt-4 text-gray-500 text-sm">{t.live}</p>
    </div>
  );
};

export default LiveInterface;
