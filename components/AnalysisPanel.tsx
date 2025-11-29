import React, { useState, useEffect } from 'react';
import { Sparkles, BrainCircuit, RefreshCw, Power } from 'lucide-react';
import { RoundData } from '../types';
import { analyzeTrends } from '../services/geminiService';

interface AnalysisPanelProps {
  history: RoundData[];
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ history }) => {
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [lastAnalyzedId, setLastAnalyzedId] = useState<number>(0);
  const [autoAnalyze, setAutoAnalyze] = useState<boolean>(false);

  // Auto-analyze effect
  useEffect(() => {
    if (autoAnalyze && history.length >= 5 && history.length > 0) {
      const lastId = history[history.length - 1].id;
      // Debounce or check if this ID was already analyzed to prevent loops, 
      // though 'lastAnalyzedId' check in handleAnalyze logic would handle it if I exposed it.
      // Here we just call handleAnalyze and let the loading state manage flow
      if (lastId !== lastAnalyzedId && !loading) {
        handleAnalyze();
      }
    }
  }, [history, autoAnalyze, lastAnalyzedId, loading]);

  const handleAnalyze = async () => {
    if (history.length < 5) return;
    
    setLoading(true);
    // Add small delay to mimic "reading" the data
    await new Promise(r => setTimeout(r, 600)); 
    
    const result = await analyzeTrends(history);
    setAnalysis(result);
    if (history.length > 0) {
      setLastAnalyzedId(history[history.length - 1].id);
    }
    setLoading(false);
  };

  const isStale = history.length > 0 && history[history.length - 1].id !== lastAnalyzedId;

  return (
    <div className="bg-gradient-to-br from-slate-900 to-black p-5 rounded-xl border border-indigo-500/30 shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full -mr-10 -mt-10 pointer-events-none"></div>
      
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-4 relative z-10 gap-4">
        <h3 className="text-indigo-400 font-bold flex items-center gap-2">
          <BrainCircuit size={20} />
          IA ANALISTA - ONLINE
        </h3>
        
        <div className="flex items-center gap-2">
            <button 
                onClick={() => setAutoAnalyze(!autoAnalyze)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border ${
                    autoAnalyze 
                    ? 'bg-indigo-900/50 border-indigo-500 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.3)]' 
                    : 'bg-transparent border-neutral-700 text-neutral-500 hover:border-neutral-500'
                }`}
            >
                <Power size={12} className={autoAnalyze ? "text-indigo-400" : ""} />
                {autoAnalyze ? 'AUTO: ON' : 'AUTO: OFF'}
            </button>

            <button
            onClick={handleAnalyze}
            disabled={loading || history.length < 5}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                loading 
                ? 'bg-slate-800 text-slate-500 cursor-wait' 
                : isStale 
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_15px_rgba(79,70,229,0.5)]' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
            }`}
            >
            {loading ? (
                <RefreshCw size={14} className="animate-spin" />
            ) : (
                <Sparkles size={14} />
            )}
            {loading ? 'PROCESSANDO...' : 'ANALISAR AGORA'}
            </button>
        </div>
      </div>

      <div className="min-h-[80px] text-sm text-indigo-100/90 leading-relaxed bg-slate-950/80 p-4 rounded-lg border border-indigo-500/20 font-mono relative">
        {loading && (
             <div className="absolute top-2 right-2 flex gap-1">
                 <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></span>
                 <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-75"></span>
                 <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-150"></span>
             </div>
        )}
        {analysis ? (
          <div className="animate-in fade-in duration-500">
             <span className="text-indigo-500 font-bold mr-2">{'>'}</span>
             <span className="whitespace-pre-wrap">{analysis}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-2 py-4">
            <BrainCircuit size={24} className="opacity-20" />
            <p className="text-xs uppercase tracking-wide">Aguardando dados para conexão Neural...</p>
          </div>
        )}
      </div>
      
      <div className="flex justify-between items-center mt-3">
         <p className="text-[10px] text-slate-600">
            *IA baseada no modelo Gemini 2.5 Flash. Latência: ~200ms.
        </p>
        <div className="flex gap-1">
            <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></div>
            <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse delay-75"></div>
            <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse delay-150"></div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisPanel;