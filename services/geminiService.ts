
import { GoogleGenAI } from "@google/genai";
import { Match } from "../types";

export const getMatchAnalysis = async (match: Match): Promise<string> => {
  // Use the correct initialization with named parameters and direct access to process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Act as a world-class football tactical analyst and betting expert. 
    Analyze this match: ${match.teams.home.name} vs ${match.teams.away.name}.
    Current Status: ${match.fixture.status.long} (${match.fixture.status.elapsed ?? 0}').
    Score: ${match.goals.home ?? 0} - ${match.goals.away ?? 0}.
    League: ${match.league.name}.
    
    1. TACTICAL ANALYSIS: Provide a concise expert insight on the match flow and key performers.
    2. BETTING TIPS: Provide 3-5 specific betting tips (e.g., Over/Under, Both Teams to Score, Next Goal, Corner counts) with rationales based on current dynamics.
    
    Use professional, high-energy football language. Include a disclaimer at the end about responsible betting.
  `;

  try {
    // Correct method call and parameter structure as per @google/genai coding guidelines
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.7,
        topK: 40,
        topP: 0.9,
      }
    });
    
    // Use .text property to access the result string directly
    return response.text || "Analysis currently unavailable.";
  } catch (error) {
    console.error("Gemini analysis error:", error);
    return "The tactical insights are momentarily blocked. Please try again shortly.";
  }
};
