import React, { useState } from 'react';
import { Plus, RotateCcw, AlertCircle, Radio, Power, Coins } from 'lucide-react';
import { WalletState } from '../types';

interface ControlPanelProps {
  onAdd: (value: number) => void;
  onReset: () => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  wallet: WalletState;
  onUpdateBet: (amount: number) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
    onAdd, 
    onReset, 
    isSimulating, 
    onToggleSimulation,
    wallet,
    onUpdateBet
}) => {
  const [inputValue, setInputValue] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(inputValue);
    
    if (isNaN(val) || val < 1.0) {
      setError('Valor inválido');
      return;
    }
    
    setError(null);
    onAdd(val);
    setInputValue('');
  };

  const handleQuickAdd = (val: number) => {
    onAdd(val);
  };

  return (
    <div className="bg-neutral-900 p-5 rounded-xl border border-neutral-800 shadow-lg relative overflow-hidden flex flex-col h-full">
      {/* Active Indicator Line */}
      <div className={`absolute top-0 left-0 w-1 h-full transition-all duration-500 ${isSimulating ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-neutral-700'}`}></div>
      
      {/* Header */}
      <div className="flex flex-col gap-4 mb-4">
        <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 tracking-tight">
            CONTROLE DE OPERAÇÃO
            </h2>
            <button 
                onClick={onReset}
                className="text-[10px] hover:text-white text-neutral-500 transition-colors uppercase font-bold flex items-center gap-1"
            >
                <RotateCcw size={10} /> RESET
            </button>
        </div>

        {/* Bet Amount Config */}
        <div className="bg-black/30 p-3 rounded-lg border border-neutral-800">
            <label className="text-[10px] text-neutral-500 font-bold uppercase mb-2 flex items-center gap-1">
                <Coins size={10} /> Valor da Aposta (Auto)
            </label>
            <div className="flex gap-2">
                <input 
                    type="number" 
                    value={wallet.betAmount}
                    onChange={(e) => onUpdateBet(Number(e.target.value))}
                    disabled={isSimulating}
                    className="w-full bg-neutral-900 text-white border border-neutral-700 rounded px-2 py-1 text-sm font-mono focus:border-red-500 outline-none disabled:opacity-50"
                />
                <span className="text-neutral-500 text-xs font-mono self-center">MT</span>
            </div>
        </div>
        
        {/* Connection Button */}
        <button 
            onClick={onToggleSimulation}
            className={`w-full py-3 px-4 rounded-lg font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg border ${
                isSimulating 
                ? 'bg-red-600/10 border-red-600 text-red-500 hover:bg-red-600/20 animate-pulse' 
                : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-white hover:shadow-emerald-500/20'
            }`}
        >
            {isSimulating ? (
                <>
                    <Power size={14} /> PARAR ROBÔ
                </>
            ) : (
                <>
                    <Radio size={14} /> INICIAR AUTO-BET
                </>
            )}
        </button>
      </div>

      <hr className="border-neutral-800 mb-4" />

      {/* Manual Input Form */}
      <div className={`transition-opacity duration-300 flex-1 ${isSimulating ? 'opacity-40 pointer-events-none grayscale' : 'opacity-100'}`}>
        <p className="text-[10px] text-neutral-500 font-bold uppercase mb-2">Inserção Manual (Offline)</p>
        <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
            <div className="relative flex-1">
            <input
                type="number"
                step="0.01"
                min="1.00"
                placeholder="0.00x"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-full bg-black text-white border border-neutral-700 rounded-lg py-3 px-4 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 text-lg font-mono placeholder-neutral-700 transition-all"
            />
            {error && (
                <div className="absolute -bottom-5 left-0 text-[10px] text-red-500 flex items-center gap-1">
                <AlertCircle size={10} /> {error}
                </div>
            )}
            </div>
            <button
            type="submit"
            className="bg-neutral-800 hover:bg-neutral-700 text-white font-bold py-3 px-4 rounded-lg flex items-center gap-2 transition-colors border border-neutral-700"
            >
            <Plus size={20} />
            </button>
        </form>
        
        {/* Quick Actions */}
        <div className="grid grid-cols-4 gap-2">
            {[1.50, 2.00, 5.00, 10.0].map((val) => (
            <button
                key={val}
                onClick={() => handleQuickAdd(val)}
                className="py-1.5 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 hover:border-red-500/30 text-neutral-300 rounded text-xs font-mono transition-all"
            >
                {val.toFixed(2)}x
            </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;