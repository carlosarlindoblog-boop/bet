import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { RoundData } from '../types';

interface HistoryChartProps {
  data: RoundData[];
}

const HistoryChart: React.FC<HistoryChartProps> = ({ data }) => {
  // Take last 30 rounds for readability
  const chartData = data.slice(-30);

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center border border-slate-700 rounded-lg bg-slate-800/50 text-slate-400">
        Nenhum dado disponível para o gráfico
      </div>
    );
  }

  return (
    <div className="h-72 w-full p-2 bg-slate-800 rounded-xl border border-slate-700 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-400 mb-2 px-2">Tendência (Últimas 30 Rodadas)</h3>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis 
            dataKey="id" 
            hide={true} 
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={12}
            domain={[1, 'auto']}
            allowDataOverflow={false}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }}
            itemStyle={{ color: '#fbbf24' }}
            formatter={(value: number) => [`${value.toFixed(2)}x`, 'Multiplicador']}
            labelFormatter={(label) => `Rodada #${label}`}
          />
          <ReferenceLine y={2.0} stroke="#10b981" strokeDasharray="3 3" label={{ position: 'right', value: '2.0x', fill: '#10b981', fontSize: 10 }} />
          <Line 
            type="monotone" 
            dataKey="multiplier" 
            stroke="#e11d48" 
            strokeWidth={2}
            dot={{ r: 3, fill: '#e11d48', strokeWidth: 0 }}
            activeDot={{ r: 6, fill: '#fbbf24' }}
            animationDuration={500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HistoryChart;