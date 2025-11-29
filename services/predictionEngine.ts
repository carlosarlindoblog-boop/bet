import { RoundData } from "../types";

// Algoritmo de simulação de probabilidade baseado em heurística de jogos Crash
export const calculateNextRoundPrediction = (history: RoundData[]) => {
  // Estado padrão se não houver dados suficientes
  if (history.length < 3) {
    return {
      confidence: 0,
      type: 'WAIT',
      target: 0,
      reason: "Aguardando dados..."
    };
  }

  const lastRounds = history.slice(-10); // Analisar histórico recente
  const last = lastRounds[lastRounds.length - 1];
  const lastMultiplier = last.multiplier;
  
  // Contadores recentes
  let consecutiveBlues = 0;
  let consecutivePurples = 0;
  
  // Verifica sequência atual (inversa) de Azuis (<2x)
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].multiplier < 2.00) {
      consecutiveBlues++;
      consecutivePurples = 0; 
    } else {
      break; 
    }
  }

  // Verifica sequência atual (inversa) de Roxos (>=2x)
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].multiplier >= 2.00) {
      consecutivePurples++;
      consecutiveBlues = 0;
    } else {
      break;
    }
  }

  // --- LÓGICA AVANÇADA DE PREVISÃO DE SAQUE ---

  // 1. ESTRATÉGIA DE RECUPERAÇÃO (Pos-Recolha)
  // Se houver 3 ou 4 azuis seguidos, a chance de uma vela roxa (>2x) aumenta drasticamente.
  if (consecutiveBlues >= 3) {
    const riskFactor = consecutiveBlues > 4 ? 0.95 : 0.88;
    return {
      confidence: riskFactor * 100,
      type: 'ENTRY',
      target: 2.00, // Alvo clássico para dobrar banca
      reason: `PADRÃO DE RECOLHA DETECTADO (${consecutiveBlues}x Azuis). Probabilidade alta de quebra de sequência.`
    };
  }

  // 2. ESTRATÉGIA PÓS-ROSA (Vela > 10x)
  // Após uma vela rosa, é comum vir uma sequência de azuis (correção) ou um espelho (outra rosa).
  // Se a última foi rosa, recomendamos cautela extrema ou entrada rápida.
  if (lastMultiplier >= 10.00) {
    return {
      confidence: 45,
      type: 'WAIT',
      target: 1.10, // Saque imediato se for jogar
      reason: "ALERTA DE VELA ROSA RECENTE. O servidor tende a entrar em correção."
    };
  }

  // 3. ESTRATÉGIA DE FORÇA (2 Roxos seguidos)
  // Frequentemente forma trios. Tentar buscar 1.50x a 2.00x.
  if (consecutivePurples === 2) {
    return {
      confidence: 78,
      type: 'ENTRY',
      target: 1.90, // Saque um pouco antes de 2x para segurança
      reason: "TENDÊNCIA DE ALTA. Padrão de confirmação de força detectado."
    };
  }

  // 4. ESTRATÉGIA ALTERNADA (1.50x fixo)
  // Se o histórico mostra volatilidade (altos e baixos misturados), buscar alvo seguro.
  // Analisa os ultimos 5: se media > 3x, o momento é pagador.
  const recentAvg = lastRounds.slice(-5).reduce((a, b) => a + b.multiplier, 0) / 5;
  if (recentAvg > 3.00 && consecutiveBlues < 2) {
    return {
      confidence: 65,
      type: 'ENTRY',
      target: 1.50,
      reason: "MOMENTO PAGADOR. Média recente alta. Buscar lucro rápido."
    };
  }

  // 5. PROTEÇÃO DE CAPITAL (Padrao Neutro)
  if (lastMultiplier < 1.20) {
     return {
      confidence: 60,
      type: 'WAIT', // Melhor esperar para ver se vira sequencia de azuis
      target: 0, 
      reason: "CRASH PREMATURO (<1.20x). Risco de instabilidade."
    };
  }

  // Padrão Genérico
  return {
    confidence: 50,
    type: 'WAIT',
    target: 0,
    reason: "Analisando padrões... Aguarde sinal claro."
  };
};