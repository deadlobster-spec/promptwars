import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

/**
 * Analyze content using Gemini 2.5 Flash with JSON response.
 * @param {string} systemPrompt - System instruction for the model
 * @param {string} userPrompt - User prompt/content to analyze
 * @param {Object|null} inlineData - Optional base64 inline data { mimeType, data }
 * @returns {Promise<Object>} Parsed JSON response with verdict, riskScore, summary, redFlags, recommendedAction
 */
export async function analyzeContent(systemPrompt, userPrompt, inlineData = null) {
  const contents = [
    { role: 'user', parts: [{ text: userPrompt }] }
  ];

  if (inlineData) {
    contents[0].parts.push({
      inlineData: {
        mimeType: inlineData.mimeType,
        data: inlineData.data
      }
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          verdict: { type: 'STRING', enum: ['safe', 'suspicious', 'malicious'] },
          riskScore: { type: 'INTEGER', minimum: 0, maximum: 100 },
          summary: { type: 'STRING' },
          redFlags: { type: 'ARRAY', items: { type: 'STRING' } },
          recommendedAction: { type: 'STRING' }
        },
        required: ['verdict', 'riskScore', 'summary', 'redFlags', 'recommendedAction']
      }
    }
  });

  return JSON.parse(response.text);
}