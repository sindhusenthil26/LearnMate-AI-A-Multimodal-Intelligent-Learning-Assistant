import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useHistory } from './HistoryContext';
import { chatWithNova } from '../services/gemini';

interface NovaContextType {
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  currentTranscript: string;
  aiCaption: string;
  activeSession: boolean;
  startSession: () => void;
  stopSession: () => void;
  stopSpeaking: () => void;
  resetSession: () => void;
}

const NovaContext = createContext<NovaContextType | undefined>(undefined);

export function NovaProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  const { addHistory, getHistoryByType } = useHistory();
  const [activeSession, setActiveSession] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [aiCaption, setAiCaption] = useState('');
  const [history, setHistory] = useState<{ role: 'user' | 'model'; parts: { text: string }[] }[]>([]);

  // Load last session on init if desired, but Nova usually starts fresh
  // For Nova, we'll just save it to history when session ends or after each interaction.


  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize Speech Recognition once
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = profile?.language || 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        console.log("Speech recognition started");
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            const final = event.results[i][0].transcript;
            setCurrentTranscript(final);
            handleUserMessage(final);
          } else {
            interimTranscript += event.results[i][0].transcript;
            setCurrentTranscript(interimTranscript);
          }
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        console.log("Speech recognition ended");
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error", event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setActiveSession(false);
          setAiCaption("Microphone access denied. Please check your browser permissions.");
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      window.speechSynthesis.cancel();
    };
  }, []);

  // Update recognition language when profile changes
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = profile?.language || 'en-US';
    }
  }, [profile?.language]);

  // Restart logic when states change
  useEffect(() => {
    if (activeSession && !isSpeaking && !isProcessing && !isListening && profile?.autoListen) {
      const timer = setTimeout(() => {
        if (activeSession && !isSpeaking && !isProcessing && !isListening) {
          try {
            recognitionRef.current.start();
          } catch (e) {
            // Might already be started
          }
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [activeSession, isSpeaking, isProcessing, isListening, profile?.autoListen]);

  const handleUserMessage = async (message: string) => {
    if (!message.trim()) return;
    setIsProcessing(true);
    
    // Add user message to history
    const updatedHistory = [...history, { role: 'user' as const, parts: [{ text: message }] }];
    setHistory(updatedHistory);

    try {
      const reply = await chatWithNova(
        message,
        profile?.language || 'English',
        history // Pass current history
      );

      if (reply) {
        setAiCaption(reply);
        // Add model reply to history
        const finalHistory = [...updatedHistory, { role: 'model' as const, parts: [{ text: reply }] }];
        setHistory(finalHistory);
        
        // Persist to history collection
        const title = message.length > 30 ? message.substring(0, 30) + '...' : message;
        addHistory('nova', title, { history: finalHistory });

        if (profile?.voiceReply !== false) {
          speakReply(reply);
        }
      }
    } catch (error) {
      console.error("Gemini Error:", error);
      setAiCaption("Connection lost. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const speakReply = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = profile?.language || 'en-US';
    
    const setVoiceAndSpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(v => v.lang === utterance.lang) || 
                    voices.find(v => v.lang.startsWith(utterance.lang.split('-')[0])) ||
                    voices[0];
      
      if (voice) utterance.voice = voice;
      
      utterance.onstart = () => {
        setIsSpeaking(true);
        if (recognitionRef.current) {
          try { recognitionRef.current.stop(); } catch(e) {}
        }
      };

      utterance.onend = () => {
        setIsSpeaking(false);
      };

      utterance.onerror = (e) => {
        console.error("Speech Synthesis Error", e);
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        setVoiceAndSpeak();
        window.speechSynthesis.onvoiceschanged = null;
      };
    } else {
      setVoiceAndSpeak();
    }
  };

  const startSession = () => {
    setActiveSession(true);
    setHistory([]); // Fresh start
    const greeting = "Hello! I'm NOVA. How can I help you learn today?";
    setAiCaption(greeting);
    setCurrentTranscript("");
    
    // Speak greeting then start listening is handled by useEffect
    speakReply(greeting);
  };

  const stopSession = () => {
    setActiveSession(false);
    setIsListening(false);
    setIsSpeaking(false);
    setIsProcessing(false);
    if (recognitionRef.current) recognitionRef.current.stop();
    window.speechSynthesis.cancel();
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const resetSession = () => {
    stopSession();
    setHistory([]);
    setTimeout(() => startSession(), 200);
  };

  return (
    <NovaContext.Provider value={{
      isListening, isSpeaking, isProcessing, currentTranscript, aiCaption, activeSession,
      startSession, stopSession, stopSpeaking, resetSession
    }}>
      {children}
    </NovaContext.Provider>
  );
}

export const useNova = () => {
  const context = useContext(NovaContext);
  if (context === undefined) {
    throw new Error('useNova must be used within a NovaProvider');
  }
  return context;
};
