import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Award, ChevronRight, CheckCircle2, XCircle, RefreshCcw, Loader2, Search, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { generateQuiz } from '../services/gemini';
import { useHistory } from '../contexts/HistoryContext';

interface Question {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export default function Quiz() {
  const { profile } = useAuth();
  const { addHistory } = useHistory();
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setQuizFinished(false);
    setScore(0);
    setCurrentIndex(0);
    
    try {
      const data = await generateQuiz(
        topic,
        profile?.language || 'English'
      );
      if (Array.isArray(data)) {
        setQuestions(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOptionSelect = (option: string) => {
    if (selectedOption) return;
    setSelectedOption(option);
    setShowExplanation(true);
    if (option === questions![currentIndex].answer) {
      setScore(s => s + 1);
    }
  };

  const handleNext = async () => {
    if (currentIndex < questions!.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      setQuizFinished(true);
      // Save to history
      await addHistory('quiz', `Quiz: ${topic}`, { 
        topic, 
        score, 
        total: questions?.length,
        percentage: Math.round((score / (questions?.length || 1)) * 100)
      });
    }
  };

  if (quizFinished) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center p-8 space-y-8 text-center"
      >
        <div className="w-32 h-32 bg-blue-600/10 rounded-full flex items-center justify-center text-blue-500 shadow-2xl">
          <Award className="w-16 h-16" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Quiz Complete!</h2>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">You scored {score} out of {questions?.length}</p>
        </div>
        <div className="flex flex-col w-full space-y-3">
          <button 
            onClick={() => { setQuestions(null); setTopic(''); }}
            className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl shadow-2xl shadow-blue-900/20 transition-all active:scale-95 text-xs uppercase tracking-widest"
          >
            Try Another Topic
          </button>
          <button 
            onClick={handleGenerate}
            className="w-full py-4 bg-white/5 text-white border border-white/10 font-bold rounded-xl hover:bg-white/10 transition-all active:scale-95 text-xs uppercase tracking-widest"
          >
            Retake This Quiz
          </button>
        </div>
      </motion.div>
    );
  }

  if (questions) {
    const q = questions[currentIndex];
    return (
      <div className="space-y-8">
        <header className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest tracking-widest">Question {currentIndex + 1} of {questions.length}</h3>
          <div className="px-4 py-1.5 bg-blue-600/10 text-blue-500 rounded-full text-[10px] font-bold uppercase tracking-widest">
            Score: {score}
          </div>
        </header>

        <div className="space-y-8">
          <h2 className="text-2xl font-bold text-white leading-tight tracking-tight">
            {q.question}
          </h2>

          <div className="space-y-3">
            {q.options.map((option, i) => (
              <button
                key={i}
                onClick={() => handleOptionSelect(option)}
                disabled={!!selectedOption}
                className={cn(
                  "w-full p-5 rounded-2xl text-left font-bold transition-all border-2",
                  selectedOption === option 
                    ? (option === q.answer ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : "bg-rose-500/10 border-rose-500 text-rose-400")
                    : (selectedOption && option === q.answer ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : "bg-white/5 border-white/5 hover:border-blue-500/30 text-gray-300")
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm">{option}</span>
                  {selectedOption === option && (
                    option === q.answer ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />
                  )}
                  {selectedOption && option === q.answer && selectedOption !== option && (
                    <CheckCircle2 className="w-5 h-5" />
                  )}
                </div>
              </button>
            ))}
          </div>

          <AnimatePresence>
            {showExplanation && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bento-card p-6 bg-blue-600/5 border-blue-500/20"
              >
                <h4 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-3">Expert Explanation</h4>
                <p className="text-sm text-gray-300 leading-relaxed font-medium">{q.explanation}</p>
                <button 
                  onClick={handleNext}
                  className="mt-6 w-full py-4 bg-white text-black font-bold rounded-xl flex items-center justify-center space-x-2 transition-all active:scale-95 text-xs uppercase tracking-widest"
                >
                  <span>{currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-1">Knowledge Check</h2>
        <h1 className="text-4xl font-bold text-white tracking-tight mb-2">Smart Quiz</h1>
        <p className="text-gray-500 font-medium">Generate a custom sprint on any topic to test your mastery.</p>
      </header>

      <div className="space-y-8">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input 
            type="text" 
            placeholder="What should we quiz on?"
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-2xl py-6 pl-14 pr-6 focus:outline-none focus:border-blue-500/50 transition-all font-bold text-lg placeholder:text-gray-700"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          />
        </div>

        <button 
          onClick={handleGenerate}
          disabled={isGenerating || !topic.trim()}
          className="w-full py-5 bg-blue-600 text-white font-bold rounded-2xl shadow-2xl shadow-blue-900/40 flex items-center justify-center space-x-3 disabled:opacity-50 transition-all active:scale-95 group"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="uppercase tracking-widest text-sm">Forging Quiz...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-6 h-6 group-hover:scale-125 transition-transform" />
              <span className="uppercase tracking-widest text-sm">Start Knowledge Sprint</span>
            </>
          )}
        </button>

        <div className="bento-card p-8 dot-pattern">
          <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6 px-1">Lightning Topics</h4>
          <div className="flex flex-wrap gap-2.5">
            {['Ancient Rome', 'The Solar System', 'Blockchain', 'Cell Division'].map((t) => (
              <button 
                key={t}
                onClick={() => setTopic(t)}
                className="px-5 py-2.5 bg-white/5 border border-white/5 rounded-full text-xs font-bold text-gray-400 hover:border-blue-500/30 hover:text-white transition-all uppercase tracking-wider"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
