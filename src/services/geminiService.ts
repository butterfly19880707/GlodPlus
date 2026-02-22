import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface GoldDataPoint {
  date: string;
  price: number;
}

export const getGoldPrediction = async (historicalData: GoldDataPoint[], currentPrice: number) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this monthly gold price data for the past 50 years and provide a predictive outlook for the next 12 months. 
    Historical Data (Date: Price): ${historicalData.slice(-60).map(d => `${d.date}: $${d.price}`).join(", ")}
    Current Price: $${currentPrice}
    
    Consider macroeconomic factors like inflation, interest rates, and geopolitical stability.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          forecast: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                predictedPrice: { type: Type.NUMBER },
                confidence: { type: Type.STRING },
                reasoning: { type: Type.STRING }
              },
              required: ["date", "predictedPrice", "reasoning"]
            }
          },
          summary: { type: Type.STRING },
          riskFactors: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["forecast", "summary", "riskFactors"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const extractMonthlyDataFromUrl = async (url: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Extract the monthly average gold prices for the last 50 years (from 1974 to 2025) from this URL: ${url}. 
    Return the data as a JSON array of objects with 'date' (YYYY-MM) and 'price' (nominal price).`,
    config: {
      tools: [{ urlContext: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING },
            price: { type: Type.NUMBER }
          },
          required: ["date", "price"]
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
};
