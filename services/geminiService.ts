
import { GoogleGenAI, Type } from "@google/genai";
import { AIExplanation } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMathExplanation = async (expression: string, result: string): Promise<AIExplanation> => {
  const prompt = `Explain the mathematical context or significance of the result ${result} obtained from the expression ${expression}. Provide a concise concept name, a clear explanation, and a real-world usage example.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          concept: { type: Type.STRING, description: "A brief title for the mathematical concept." },
          explanation: { type: Type.STRING, description: "Detailed but concise explanation." },
          realWorldUsage: { type: Type.STRING, description: "How this number or operation is used in the real world." }
        },
        required: ["concept", "explanation", "realWorldUsage"]
      }
    }
  });

  try {
    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    return {
      concept: "Calculation Result",
      explanation: `The result of ${expression} is exactly ${result}.`,
      realWorldUsage: "General arithmetic used in daily accounting and measurements."
    };
  }
};
