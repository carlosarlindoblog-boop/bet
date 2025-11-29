export interface RoundData {
  id: number;
  multiplier: number;
  timestamp: string;
  color: 'blue' | 'purple' | 'pink' | 'red'; // Visual indicator based on value
}

export interface Stats {
  totalRounds: number;
  avgMultiplier: number;
  maxMultiplier: number;
  last10Avg: number;
  safeCount: number; // < 2.00x
  riskCount: number; // >= 2.00x
}

export interface PredictionResult {
  confidence: number; // 0-100
  type: 'ENTRY' | 'WAIT' | 'CASHOUT';
  target: number;
  reason: string;
}

export interface WalletState {
  balance: number;
  startBalance: number;
  currentProfit: number;
  dailyGoal: number;
  betAmount: number;
  autoMode: boolean;
}

export enum MultiplierColor {
  LOW = 'blue',    // 1.00 - 1.99
  MEDIUM = 'purple', // 2.00 - 9.99
  HIGH = 'pink',   // 10.00 - 99.99
  JACKPOT = 'red'  // 100+
}