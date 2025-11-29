import React, { useMemo } from 'react';
import { RoundData, Stats } from '../types';
import { TrendingUp, TrendingDown, Target, Activity } from 'lucide-react';

interface StatsCardsProps {
  history: RoundData[];
}

const StatsCards: React.FC<StatsCardsProps> = ({ history }) => {
  const stats: Stats = useMemo(() => {
    const total = history.length;
    if (total === 0) {
      return { totalRounds: 0, avgMultiplier: 0, maxMultiplier: 0, last10Avg: 0, safeCount: 0, riskCount: 0 };
    }

    const sum = history.reduce((acc, curr) => acc + curr.multiplier, 0);
    const max = Math.max(...history.map(r => r.multiplier));
    const safe = history.filter(r => r.multiplier < 2.0).length;
    const risk = total - safe;
    
    const last10 = history.slice(-10);
    const last10Sum = last10.reduce((acc, curr) => acc + curr.multiplier, 0);

    return {
      totalRounds: total,
      avgMultiplier: sum / total,
      maxMultiplier: max,
      last10Avg: last10.length ? last10Sum / last10.length : 0,
      safeCount: safe,
      riskCount: risk
    };
  }, [history]);

  const safePercent = stats.totalRounds ? ((stats.safeCount / stats.totalRounds) * 100).toFixed(0) : 0;
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {/* Average Card */}
      <div className="bg-neutral-900 p-4 rounded-xl border border-neutral-800 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
          <Activity size={40} className="text-red-500" />
        </div>
        <p className="text-neutral-500 text-[10px] font-black uppercase tracking-wider">Média Geral</p>
        <p className="text-2xl font-bold text-white mt-1">{stats.avgMultiplier.toFixed(2)}x</p>
      </div>

      {/* Max Card */}
      <div className="bg-neutral-900 p-4 rounded-xl border border-neutral-800 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
          <Target size={40} className="text-pink-500" />
        </div>
        <p className="text-neutral-500 text-[10px] font-black uppercase tracking-wider">Pico (Max)</p>
        <p className="text-2xl font-bold text-pink-500 mt-1">{stats.maxMultiplier.toFixed(2)}x</p>
      </div>

      {/* Last 10 Trend */}
      <div className="bg-neutral-900 p-4 rounded-xl border border-neutral-800 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
          {stats.last10Avg > stats.avgMultiplier ? (
            <TrendingUp size={40} className="text-emerald-500" />
          ) : (
            <TrendingDown size={40} className="text-red-500" />
          )}
        </div>
        <p className="text-neutral-500 text-[10px] font-black uppercase tracking-wider">Tendência (10x)</p>
        <p className={`text-2xl font-bold mt-1 ${stats.last10Avg >= 2 ? 'text-emerald-500' : 'text-red-500'}`}>
          {stats.last10Avg.toFixed(2)}x
        </p>
      </div>

      {/* Risk Ratio */}
      <div className="bg-neutral-900 p-4 rounded-xl border border-neutral-800 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
          <div className="h-10 w-10 rounded-full border-4 border-neutral-700 flex items-center justify-center text-[10px] font-bold text-white">
            %
          </div>
        </div>
        <p className="text-neutral-500 text-[10px] font-black uppercase tracking-wider">Prob. Azul (&lt;2x)</p>
        <div className="flex items-end gap-2 mt-1">
            <p className="text-2xl font-bold text-blue-400">{safePercent}%</p>
        </div>
        <div className="w-full bg-neutral-800 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full" style={{ width: `${safePercent}%` }}></div>
        </div>
      </div>
    </div>
  );
};

export default StatsCards;