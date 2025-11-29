import React from 'react';
import { Wallet, Target, Trophy, Ban } from 'lucide-react';
import { WalletState } from '../types';

interface WalletPanelProps {
  wallet: WalletState;
}

const WalletPanel: React.FC<WalletPanelProps> = ({ wallet }) => {
  const progress = Math.min((wallet.currentProfit / wallet.dailyGoal) * 100, 100);
  const isGoalReached = wallet.currentProfit >= wallet.dailyGoal;
  const isNegative = wallet.currentProfit < 0;

  return (
    <div className="bg-gradient-to-r from-neutral-900 to-black p-4 rounded-xl border border-neutral-800 shadow-lg relative overflow-hidden">
      {isGoalReached && (
        <div className="absolute inset-0 bg-emerald-900/40 z-0 flex items-center justify-center animate-pulse">
           <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        </div>
      )}

      <div className="relative z-10 flex flex-col md:flex-row justify-between gap-4">
        
        {/* Balance Section */}
        <div className="flex items-center gap-4">
          <div className="p-3 bg-neutral-800 rounded-lg border border-neutral-700">
            <Wallet className="text-white" size={24} />
          </div>
          <div>
            <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">Saldo Disponível</p>
            <p className="text-2xl font-black text-white font-mono">{wallet.balance.toFixed(2)} MT</p>
          </div>
        </div>

        {/* Profit/Goal Section */}
        <div className="flex-1 bg-neutral-800/50 rounded-lg p-3 border border-neutral-700/50">
          <div className="flex justify-between items-end mb-2">
            <div>
               <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider flex items-center gap-1">
                 <Target size={12} /> Meta Diária (+{wallet.dailyGoal} MT)
               </p>
               <p className={`text-xl font-black font-mono mt-1 ${isNegative ? 'text-red-500' : isGoalReached ? 'text-emerald-400' : 'text-blue-400'}`}>
                 {wallet.currentProfit > 0 ? '+' : ''}{wallet.currentProfit.toFixed(2)} MT
               </p>
            </div>
            {isGoalReached ? (
                <div className="flex items-center gap-1 text-emerald-500 font-black text-xs bg-emerald-900/30 px-2 py-1 rounded border border-emerald-500/30 animate-bounce">
                    <Trophy size={12} /> META BATIDA!
                </div>
            ) : (
                <div className="text-right">
                    <p className="text-[10px] text-neutral-500">Restam</p>
                    <p className="text-xs font-mono text-white">{(wallet.dailyGoal - wallet.currentProfit).toFixed(2)} MT</p>
                </div>
            )}
          </div>
          
          {/* Progress Bar */}
          <div className="w-full h-2 bg-neutral-900 rounded-full overflow-hidden border border-neutral-700">
            <div 
                className={`h-full transition-all duration-1000 ${isGoalReached ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                style={{ width: `${Math.max(0, progress)}%` }}
            ></div>
          </div>
        </div>

        {/* Bot Status */}
        <div className="flex flex-col justify-center items-end min-w-[100px]">
           <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider mb-1">Status do Bot</p>
           {isGoalReached ? (
             <div className="flex items-center gap-2 text-red-500 font-bold text-xs bg-red-900/20 px-3 py-1.5 rounded border border-red-900/50">
                <Ban size={14} /> STOP WIN
             </div>
           ) : wallet.autoMode ? (
             <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs bg-emerald-900/20 px-3 py-1.5 rounded border border-emerald-900/50 animate-pulse">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div> RODANDO
             </div>
           ) : (
             <div className="flex items-center gap-2 text-neutral-500 font-bold text-xs bg-neutral-800 px-3 py-1.5 rounded border border-neutral-700">
                PAUSADO
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default WalletPanel;