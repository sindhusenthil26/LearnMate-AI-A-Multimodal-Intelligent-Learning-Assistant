import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Upload as UploadIcon, FileText, CheckCircle2, ChevronRight, Loader2, Sparkles, Network, Volume2, Layers } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { analyzeNotes } from '../services/gemini';
import { useHistory } from '../contexts/HistoryContext';
import { Mermaid } from '../components/Mermaid';
import { FlashcardDeck } from '../components/FlashcardDeck';

export default function Upload() {
  const { profile } = useAuth();
  const { addHistory } = useHistory();
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [showCards, setShowCards] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setAnalysis(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setError(null);
    
    try {
      if (file.type === 'text/plain') {
        const text = await file.text();
        if (!text.trim()) throw new Error("The file appears to be empty.");
        
        const result = await analyzeNotes(
          text,
          profile?.language || 'English',
          profile?.learningMode || 'Standard'
        );
        if (result) {
          setAnalysis(result);
          await addHistory('upload', `Analysis: ${file.name}`, { analysis: result, fileName: file.name });
        }
      } else {
        // Handle images/PDFs as multimodal
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const base64 = await base64Promise;
        const result = await analyzeNotes(
          '',
          profile?.language || 'English',
          profile?.learningMode || 'Standard',
          { base64, mimeType: file.type }
        );
        if (result) {
          setAnalysis(result);
          await addHistory('upload', `Analysis: ${file.name}`, { analysis: result, fileName: file.name });
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while analyzing the file.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const parseFlashcards = (text: string) => {
    const points: { front: string; back: string }[] = [];
    const lines = text.split('\n');
    lines.forEach(line => {
      const match = line.match(/^\d+\.\s*(.*)/) || line.match(/^-\s*(.*)/);
      if (match) {
        const content = match[1];
        if (content.includes(':')) {
          const [front, ...backParts] = content.split(':');
          points.push({ front: front.trim(), back: backParts.join(':').trim() });
        } else if (content.length > 5) {
          points.push({ front: 'Key Point', back: content.trim() });
        }
      }
    });
    return points.length > 2 ? points : null;
  };

  const speakAnalysis = () => {
    if (!analysis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(analysis.replace(/#/g, '').replace(/\*/g, '').replace(/```[\s\S]*?```/g, ''));
    if (profile?.language) utterance.lang = profile.language;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-8 pb-12">
      <header>
        <h2 className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-1">Study Material</h2>
        <h1 className="text-4xl font-bold text-white tracking-tight mb-2">Analyze Notes</h1>
        <p className="text-gray-500 font-medium">Upload your research and let NOVA optimize your learning.</p>
      </header>

      <div className="bento-card p-10 dot-pattern flex flex-col items-center justify-center text-center space-y-6 hover:border-blue-500/30">
        <label className="cursor-pointer w-full flex flex-col items-center">
          <div className="w-20 h-20 bg-blue-600/10 text-blue-500 rounded-3xl flex items-center justify-center mb-6 shadow-2xl transition-transform hover:scale-110">
            <UploadIcon className="w-10 h-10" />
          </div>
          <p className="text-white font-bold text-xl">Drop your file here</p>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-2">Supports TXT, PDF, Images</p>
          <input type="file" className="hidden" accept=".txt, .pdf, image/*" onChange={handleFileChange} />
        </label>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bento-card p-5 border-red-500/30 bg-red-500/5 text-red-500 flex items-center space-x-3"
        >
          <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 rotate-45" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm">Upload failed</p>
            <p className="text-xs opacity-70">{error}</p>
          </div>
          <button 
            onClick={() => setError(null)}
            className="text-[10px] font-bold uppercase tracking-widest hover:underline"
          >
            Dismiss
          </button>
        </motion.div>
      )}

      {file && !analysis && !error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bento-card p-5 flex items-center justify-between"
        >
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/5 text-gray-400 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-white text-sm truncate max-w-[200px]">{file.name}</p>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
          <button 
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-xl shadow-blue-900/20 flex items-center space-x-2 disabled:opacity-50 transition-all active:scale-95"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-xs uppercase tracking-widest">Processing...</span>
              </>
            ) : (
              <>
                <span className="text-xs uppercase tracking-widest">Analyze</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </motion.div>
      )}

      {analysis && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center space-x-2 px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-full w-fit">
            <div className="status-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Analysis Finished</span>
          </div>

          <div className="bento-card p-8 relative overflow-hidden">
             <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-3">
                  <Sparkles className="w-6 h-6 text-blue-500" />
                  <h3 className="text-2xl font-bold text-white tracking-tight">NOVA's Learning Insights</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => { setShowCards(!showCards); window.speechSynthesis.cancel(); }}
                    className={`p-2 rounded-lg transition-all ${showCards ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                    title="Toggle Study Cards"
                  >
                    <Layers className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={speakAnalysis}
                    className="p-2 bg-white/5 text-gray-400 rounded-lg hover:text-white transition-colors"
                    title="Read Analysis Aloud"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>
             </div>

             {showCards && parseFlashcards(analysis) ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 text-emerald-400">
                    <Layers className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Active Recall Mode</span>
                  </div>
                  <FlashcardDeck cards={parseFlashcards(analysis)!} />
                </div>
             ) : (
                <div className="prose prose-sm max-w-none text-gray-300 markdown-body">
                  <ReactMarkdown
                    components={{
                      code({ node, inline, className, children, ...props }: any) {
                        const match = /language-mermaid/.exec(className || '');
                        return !inline && match ? (
                          <div className="my-8">
                            <div className="flex items-center space-x-2 mb-3 text-blue-400">
                               <Network className="w-4 h-4" />
                               <span className="text-[10px] font-bold uppercase tracking-widest">Visual Concept Map</span>
                            </div>
                            <Mermaid chart={String(children).replace(/\n$/, '')} />
                          </div>
                        ) : (
                          <code className={className} {...props}>
                            {children}
                          </code>
                        );
                      }
                    }}
                  >
                    {analysis}
                  </ReactMarkdown>
                </div>
             )}
          </div>
          
          <button 
            onClick={() => setAnalysis(null)} 
            className="w-full py-4 text-gray-500 font-bold text-xs uppercase tracking-widest hover:text-gray-300 transition-colors"
          >
            Clear and re-upload
          </button>
        </motion.div>
      )}
    </div>
  );
}
