import React from 'react';
import { RoundData } from '../types';
import { calculateNextRoundPrediction } from '../services/predictionEngine';
import { Radar, Crosshair, TrendingUp, AlertOctagon } from 'lucide-react';

interface PredictionPanelProps {
  history: RoundData[];
}

const PredictionPanel: React.FC<PredictionPanelProps> = ({ history }) => {
  const prediction = calculateNextRoundPrediction(history);
  
  const isEntry = prediction.type === 'ENTRY';
  const isWait = prediction.type === 'WAIT' || prediction.type === 'CASHOUT';
  
  // Cores dinâmicas baseadas na decisão
  const mainColor = isEntry ? 'text-emerald-400' : 'text-red-500';
  const bgColor = isEntry ? 'bg-emerald-950/20' : 'bg-red-950/20';
  const borderColor = isEntry ? 'border-emerald-500/30' : 'border-red-500/30';
  const glowColor = isEntry ? 'shadow-[0_0_20px_rgba(16,185,129,0.15)]' : 'shadow-[0_0_20px_rgba(239,68,68,0.15)]';

  if (history.length < 3) {
    return (
      <div className="h-full min-h-[250px] bg-neutral-900 rounded-xl border border-neutral-800 p-6 flex flex-col items-center justify-center text-center gap-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
        <div className="w-16 h-16 rounded-full border-4 border-t-red-500 border-neutral-800 animate-spin"></div>
        <p className="text-neutral-400 font-mono text-sm animate-pulse">SINCRONIZANDO COM O SERVIDOR...</p>
      </div>
    );
  }

  return (
    <div className={`h-full min-h-[280px] rounded-xl border ${borderColor} ${bgColor} ${glowColor} p-6 relative overflow-hidden flex flex-col transition-all duration-500`}>
      
      {/* Header */}
      <div className="flex justify-between items-start mb-6 z-10">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded bg-black/40 border border-white/10 ${isEntry ? 'animate-pulse' : ''}`}>
             <Radar className={mainColor} size={20} />
          </div>
          <div>
            <h3 className="text-white font-black text-sm tracking-wider">PRÓXIMA RODADA</h3>
            <p className="text-[10px] text-neutral-400 font-mono">ALG.v4.0.2 :: ELEPHANTBET</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Precisão Estimada</p>
          <div className="flex items-center justify-end gap-2">
            <div className="w-24 h-2 bg-neutral-800 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${isEntry ? 'bg-emerald-500' : 'bg-red-500'}`} 
                style={{ width: `${prediction.confidence}%` }}
              ></div>
            </div>
            <span className={`font-mono font-bold ${mainColor}`}>{prediction.confidence.toFixed(0)}%</span>
          </div>
        </div>
      </div>

      {/* Main Prediction Display */}
      <div className="flex-1 flex flex-col items-center justify-center z-10 py-2">
        
        {isEntry ? (
          <>
            <p className="text-sm text-emerald-200/70 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
              <TrendingUp size={16} /> OPORTUNIDADE IDENTIFICADA
            </p>
            <div className="relative group cursor-default">
              <div className="absolute -inset-4 bg-emerald-500/20 rounded-full blur-xl group-hover:bg-emerald-500/30 transition-all animate-pulse"></div>
              <div className="text-6xl md:text-7xl font-black text-white drop-shadow-[0_0_10px_rgba(16,185,129,0.8)] font-mono tracking-tighter">
                {prediction.target.toFixed(2)}<span className="text-3xl text-emerald-500">x</span>
              </div>
            </div>
            <p className="mt-4 text-xs font-mono text-emerald-400/80 bg-emerald-950/50 px-3 py-1 rounded border border-emerald-500/20">
              SAQUE AUTOMÁTICO RECOMENDADO
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-red-200/70 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
              <AlertOctagon size={16} /> ALTO RISCO DETECTADO
            </p>
            <div className="text-5xl font-black text-neutral-500 font-mono tracking-tighter opacity-50">
              AGUARDAR
            </div>
            <p className="mt-4 text-xs font-mono text-red-400/80 bg-red-950/50 px-3 py-1 rounded border border-red-500/20 text-center max-w-[250px]">
              NÃO APOSTAR NESTA RODADA. MERCADO INSTÁVEL.
            </p>
          </>
        )}

      </div>

      {/* Footer / Reason */}
      <div className="mt-auto pt-4 border-t border-white/5 z-10">
        <div className="flex items-start gap-2">
            <Crosshair size={14} className="mt-1 text-neutral-500 shrink-0" />
            <p className="text-xs text-neutral-400 leading-relaxed font-mono">
                <span className={`${mainColor} font-bold`}>ANÁLISE:</span> {prediction.reason}
            </p>
        </div>
      </div>

      {/* Background Effects */}
      <div className={`absolute top-0 right-0 w-64 h-64 ${isEntry ? 'bg-emerald-500/5' : 'bg-red-500/5'} blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none`}></div>
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
    </div>
  );
};

export default PredictionPanel;