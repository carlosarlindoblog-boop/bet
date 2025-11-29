import React, { useState, useEffect, useRef } from 'react';
import { RoundData, MultiplierColor, WalletState } from './types';
import StatsCards from './components/StatsCards';
import HistoryChart from './components/HistoryChart';
import ControlPanel from './components/ControlPanel';
import AnalysisPanel from './components/AnalysisPanel';
import PredictionPanel from './components/PredictionPanel';
import WalletPanel from './components/WalletPanel';
import { calculateNextRoundPrediction } from './services/predictionEngine';
import { Plane, History, Wifi, Lock } from 'lucide-react';

const App: React.FC = () => {
  const [history, setHistory] = useState<RoundData[]>([]);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  
  // State for the "Bot" wallet
  const [wallet, setWallet] = useState<WalletState>({
    balance: 500, // Initial balance
    startBalance: 500,
    currentProfit: 0,
    dailyGoal: 1000,
    betAmount: 50,
    autoMode: false
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll history list
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [history]);

  // Simulation & Bot Logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    if (isSimulating) {
      // 1. Initial Check: If goal reached, stop immediately
      if (wallet.currentProfit >= wallet.dailyGoal) {
          setIsSimulating(false);
          return;
      }

      // Populate initial data if empty
      if (history.length === 0) {
          addRound(1.00 + Math.random());
      }

      interval = setInterval(() => {
        // --- BOT LOGIC START ---
        
        // 1. Analyze current history BEFORE the new round happens
        const prediction = calculateNextRoundPrediction(history);
        const shouldBet = prediction.type === 'ENTRY' && wallet.balance >= wallet.betAmount;
        
        // 2. Generate new result (The "Crash")
        const r = Math.random();
        let val;
        
        // Probability distribution (approximate real crash game)
        if (r < 0.46) {
          if (Math.random() < 0.3) val = 1.00 + (Math.random() * 0.20); 
          else val = 1.20 + (Math.random() * 0.79);
        } else if (r < 0.81) {
          val = 2.00 + (Math.random() * 8.00);
        } else {
          if (Math.random() < 0.05) val = 100.00 + (Math.random() * 900.00); 
          else val = 10.00 + (Math.random() * 90.00);
        }
        const crashPoint = parseFloat(val.toFixed(2));

        // 3. Process Bet Result if we bet
        if (shouldBet) {
            let winAmount = 0;
            const target = prediction.target;

            // Did the plane fly past our target?
            if (crashPoint >= target) {
                // WIN
                winAmount = (wallet.betAmount * target) - wallet.betAmount;
            } else {
                // LOSS
                winAmount = -wallet.betAmount;
            }

            // Update Wallet State
            setWallet(prev => {
                const newBalance = prev.balance + winAmount;
                const newProfit = prev.currentProfit + winAmount;
                
                // Stop if goal reached
                if (newProfit >= prev.dailyGoal) {
                    setIsSimulating(false); // Stop simulation loop
                }

                return {
                    ...prev,
                    balance: newBalance,
                    currentProfit: newProfit
                };
            });
        }

        // --- BOT LOGIC END ---

        // 4. Add result to history
        addRound(crashPoint);
      }, 4000); // 4 seconds per round
    }

    return () => clearInterval(interval);
  }, [isSimulating, history, wallet.dailyGoal, wallet.betAmount]); // Added dependencies to ensure fresh state

  // Function to determine color based on multiplier
  const getColor = (val: number): MultiplierColor => {
    if (val >= 100) return MultiplierColor.JACKPOT;
    if (val >= 10) return MultiplierColor.HIGH;
    if (val >= 2) return MultiplierColor.MEDIUM;
    return MultiplierColor.LOW;
  };

  const addRound = (value: number) => {
    setHistory(prev => {
      const newRound: RoundData = {
        id: prev.length + 1,
        multiplier: value,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        color: getColor(value)
      };
      const newHistory = [...prev, newRound];
      if (newHistory.length > 100) return newHistory.slice(-100);
      return newHistory;
    });
  };

  const resetHistory = () => {
    setHistory([]);
    setIsSimulating(false);
    setWallet(prev => ({
        ...prev,
        balance: prev.startBalance,
        currentProfit: 0
    }));
  };

  const toggleSimulation = () => {
    setIsSimulating(!isSimulating);
    setWallet(prev => ({...prev, autoMode: !isSimulating}));
  };

  const updateBetAmount = (amount: number) => {
    setWallet(prev => ({...prev, betAmount: amount}));
  };

  return (
    <div className="min-h-screen bg-black text-slate-200 pb-10 font-sans selection:bg-red-500/30">
      {/* Header ElephantBet Style */}
      <header className="bg-neutral-900 border-b-2 border-red-600 sticky top-0 z-50 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-sm flex items-center justify-center transform skew-x-[-10deg] shadow-lg shadow-red-600/20">
              <Plane className="text-white transform skew-x-[10deg] -rotate-12" size={24} fill="currentColor" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-black text-white tracking-tighter uppercase italic leading-none">
                ELEPHANT<span className="text-red-600">BET</span>
              </h1>
              <span className="text-[10px] text-neutral-400 font-mono tracking-widest uppercase">Aviator AutoBot v4</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className={`flex items-center gap-2 text-[10px] font-bold tracking-widest px-3 py-1.5 rounded border transition-colors ${isSimulating ? 'bg-red-600 text-white border-red-500 shadow-[0_0_10px_rgba(220,38,38,0.5)]' : 'bg-neutral-900 border-neutral-800 text-neutral-500'}`}>
              <Wifi size={12} className={isSimulating ? "animate-pulse" : ""} />
              {isSimulating ? 'ONLINE' : 'OFFLINE'}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        
        {/* Warning Banner */}
        {!isSimulating && history.length === 0 && (
            <div className="bg-gradient-to-r from-red-900/40 to-black border border-red-800/30 rounded-lg p-6 flex flex-col items-center justify-center text-center gap-3 animate-in fade-in slide-in-from-top-4">
                <Lock size={32} className="text-red-500 mb-2" />
                <h2 className="text-xl font-bold text-white">SISTEMA AGUARDANDO CONEXÃO</h2>
                <p className="text-neutral-400 max-w-lg text-sm">
                    Para iniciar o <strong>Bot de Gestão</strong> e simular as entradas automáticas com meta de 1000 MT, clique em 
                    <span className="text-white font-bold mx-1">INICIAR AUTO-BET</span> no painel abaixo.
                </p>
            </div>
        )}

        <WalletPanel wallet={wallet} />

        {/* Stats Row */}
        <StatsCards history={history} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Column (Inputs & Prediction) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                <ControlPanel 
                  onAdd={addRound} 
                  onReset={resetHistory} 
                  isSimulating={isSimulating}
                  onToggleSimulation={toggleSimulation}
                  wallet={wallet}
                  onUpdateBet={updateBetAmount}
                />
                <PredictionPanel history={history} />
            </div>
            
            <HistoryChart data={history} />
            <AnalysisPanel history={history} />
          </div>

          {/* Sidebar (History Feed) */}
          <div className="lg:col-span-4 bg-neutral-900 rounded-xl border border-neutral-800 shadow-lg flex flex-col h-[600px] lg:h-auto overflow-hidden">
            <div className="p-4 border-b border-neutral-800 bg-neutral-900 sticky top-0 z-10 flex justify-between items-center shadow-lg">
              <h3 className="font-black text-white flex items-center gap-2 uppercase tracking-wider text-sm">
                <History size={16} className="text-red-600" />
                Histórico
              </h3>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1 ${isSimulating ? 'bg-red-900/30 text-red-500' : 'bg-neutral-800 text-neutral-500'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isSimulating ? 'bg-red-500 animate-pulse' : 'bg-neutral-500'}`}></span>
                LIVE
              </span>
            </div>
            
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar bg-black/20">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-neutral-600 opacity-50 p-6 text-center">
                  <Plane size={32} className="mb-3 opacity-50" />
                  <p className="text-xs font-mono uppercase">Nenhum dado recebido do servidor.</p>
                </div>
              ) : (
                [...history].reverse().map((round, index) => (
                  <div key={round.id} className={`flex items-center justify-between p-3 rounded border-l-2 transition-all group animate-in slide-in-from-top-2 duration-300 ${index === 0 ? 'bg-white/5 border-white' : 'bg-black/40 border-neutral-800 hover:border-neutral-600'}`}>
                    <div className="flex flex-col">
                        <span className={`text-[10px] font-mono ${index === 0 ? 'text-white font-bold' : 'text-neutral-600'}`}>#{round.id}</span>
                        <span className="text-[10px] text-neutral-500 font-mono">{round.timestamp}</span>
                    </div>
                    <div className={`px-4 py-1.5 rounded-md font-black font-mono text-sm min-w-[90px] text-center shadow-lg relative overflow-hidden
                      ${round.multiplier >= 10 ? 'bg-pink-600 text-white shadow-pink-500/20' : 
                        round.multiplier >= 2 ? 'bg-purple-600 text-white shadow-purple-500/20' : 
                        'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                      }`}>
                      {round.multiplier >= 10 && <div className="absolute inset-0 bg-white/20 animate-pulse"></div>}
                      {round.multiplier.toFixed(2)}x
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
        
        {/* Disclaimer Footer */}
        <div className="text-center text-[10px] text-neutral-600 pb-4 font-mono">
            <p>MODO SIMULAÇÃO DE BANCA ATIVADO • GESTÃO DE RISCO AUTOMATIZADA</p>
            <p className="mt-1 opacity-50">Esta ferramenta não realiza apostas reais. É um simulador de estratégia financeira para fins educativos.</p>
        </div>

      </main>
    </div>
  );
};

export default App;