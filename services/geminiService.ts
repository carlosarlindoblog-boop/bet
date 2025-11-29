import { GoogleGenAI } from "@google/genai";
import { RoundData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeTrends = async (history: RoundData[]): Promise<string> => {
  if (history.length < 5) {
    return "Coletando amostras de dados insuficientes...";
  }

  // Get last 15 rounds for fast context
  const recentHistory = history.slice(-15).map(r => r.multiplier);
  const historyString = recentHistory.join(", ");

  const prompt = `
    MODO: LIVE_ANALYSIS | JOGO: Aviator/Crash
    DADOS (Ultimos 15): [${historyString}]
    
    Analise o fluxo IMEDIATO:
    1. TENDÊNCIA: (Alta/Baixa/Estável)
    2. PADRÃO: (Ex: "Espelho", "Sequencia Rosa", "Correção", "Recolha")
    3. PREVISÃO: Qual a chance da próxima vela ser > 2.00x? (Baixa/Média/Alta)

    Responda em estilo terminal/log, muito curto (max 2 frases). Sem saudações. Direto ao ponto.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Zero thinking for instant response
      }
    });

    return response.text || "Sem resposta do servidor neural.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Erro de conexão API. Reconectando...";
  }
};