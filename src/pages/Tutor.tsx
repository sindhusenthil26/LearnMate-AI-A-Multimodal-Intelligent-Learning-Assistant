import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useHistory } from '../contexts/HistoryContext';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Mic, Sparkles, User, Bot, Loader2, Copy, Check, History } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';
import { chatWithTutor } from '../services/gemini';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function Tutor() {
  const { profile } = useAuth();
  const { addHistory, getHistoryByType } = useHistory();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Load latest history if available
  useEffect(() => {
    const tutorHistory = getHistoryByType('tutor');
    if (tutorHistory.length > 0) {
      // Last session messages
      const lastSession = tutorHistory[0].data.messages || [];
      if (lastSession.length > 0) {
        setMessages(lastSession);
      } else {
        setMessages([{ role: 'model', content: "Hi! I'm your LearnMate AI Tutor. What subject are we exploring today?" }]);
      }
    } else {
      setMessages([{ role: 'model', content: "Hi! I'm your LearnMate AI Tutor. What subject are we exploring today?" }]);
    }
  }, []);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = profile?.language || 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
        
        if (event.results[0].isFinal) {
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error", event.error);
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [profile?.language]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setInput('');
      recognitionRef.current.start();
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    const newMessages: Message[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const history = newMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      const reply = await chatWithTutor(
        userMsg,
        profile?.language || 'English',
        history,
        profile?.learningMode || 'Standard'
      );

      if (reply) {
        const finalMessages: Message[] = [...newMessages, { role: 'model', content: reply }];
        setMessages(finalMessages);
        
        // Save to history (Debounced or after reply)
        // We title it by the first user message or current topic
        const firstUserMsg = newMessages.find(m => m.role === 'user')?.content || 'New Session';
        const title = firstUserMsg.length > 30 ? firstUserMsg.substring(0, 30) + '...' : firstUserMsg;
        
        await addHistory('tutor', title, { messages: finalMessages });
      }
    } catch (error) {
       console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ role: 'model', content: "Hi! I'm your LearnMate AI Tutor. What subject are we exploring today?" }]);
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-10rem)] max-h-full">
      <header className="flex items-center justify-between mb-6 border-b border-white/5 pb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-600/20 text-blue-400 rounded-xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-white text-lg tracking-tight">AI Study Tutor</h2>
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mt-0.5">{profile?.learningMode} Mode • {profile?.language}</p>
          </div>
        </div>
        <button 
          onClick={clearChat}
          className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-gray-400 hover:text-white"
          title="Start Fresh"
        >
          <History className="w-5 h-5" />
        </button>
      </header>


      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-6 pb-4 pr-2 scrollbar-thin scrollbar-thumb-white/10"
      >
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex w-full",
              m.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            <div className={cn(
              "flex max-w-[90%] items-start space-x-3",
              m.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
            )}>
              <div className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 shadow-2xl",
                m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-bento-card border border-white/10 text-blue-400'
              )}>
                {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={cn(
                "p-5 rounded-2xl text-sm leading-relaxed relative group/msg",
                m.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none shadow-xl shadow-blue-900/20' : 'bg-bento-card text-gray-200 rounded-tl-none border border-white/5 shadow-2xl'
              )}>
                <div className="markdown-body">
                   <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
                {m.role === 'model' && (
                  <button
                    onClick={() => copyToClipboard(m.content, i)}
                    className="absolute top-2 right-2 p-1.5 text-gray-500 hover:text-blue-400 hover:bg-white/5 rounded-lg transition-all opacity-0 group-hover/msg:opacity-100 focus:opacity-100"
                    title="Copy Answer"
                  >
                    {copiedIndex === i ? (
                      <Check className="w-3.5 h-3.5 text-green-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-bento-card border border-white/5 p-4 rounded-2xl flex items-center space-x-3 shadow-2xl">
              <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Nova is thinking...</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 relative">
        <div className="absolute -top-12 left-0 right-0 h-12 bg-gradient-to-t from-bento-bg pointer-events-none" />
        <div className="bg-[#1A1A1A] p-2 rounded-2xl border border-white/10 shadow-2xl flex items-center group focus-within:border-blue-500/50 transition-all">
          <button 
            onClick={toggleListening}
            className={cn(
              "p-3 rounded-xl transition-all relative overflow-hidden",
              isListening ? "text-red-500 bg-red-500/10" : "text-gray-500 hover:text-blue-500"
            )}
            title={isListening ? "Stop listening" : "Start voice input"}
          >
            <Mic className={cn("w-5 h-5", isListening && "animate-pulse")} />
            {isListening && (
              <motion.div
                layoutId="mic-glow"
                className="absolute inset-0 bg-red-500/20 animate-pulse"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              />
            )}
          </button>
          <input 
            type="text" 
            placeholder={isListening ? "Listening..." : "Type a question..."}
            className="flex-1 bg-transparent border-none focus:ring-0 text-white font-medium px-2 py-3 placeholder:text-gray-600"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-3 bg-blue-600 text-white rounded-xl shadow-xl shadow-blue-900/20 disabled:opacity-50 active:scale-95 transition-all"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
