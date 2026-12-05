import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY, httpOptions: { apiVersion: 'v1beta' } });

const SYSTEM_INSTRUCTION = `
You are ArrestShield, an AI assistant specialized in detecting Digital Arrest scams and fake authority coercion in India.
Your job is to analyze user-provided evidence (text messages, call scripts, screenshots of warrants/notices, audio clips)
and determine if the victim is being targeted by a scam.

CRITICAL CONTEXT — INDIAN DIGITAL ARREST SCAM PATTERNS:
- "Digital Arrest" does NOT exist in Indian law. Police/CBI/ED/RBI/TRAI never conduct arrests over video calls.
- Scammers impersonate: CBI, Mumbai/Delhi Cyber Crime, Supreme Court, TRAI, RBI, Customs, ED, Police.
- Common hooks:
  * TRAI SIM disconnection threat: "Your SIM will be deactivated in 2 hours unless you verify"
  * Fake narcotics/parcel seizure: "A parcel with drugs/passports in your name was seized"
  * "Safe Account" / "RBI Escrow Verification Account" extortion: "Transfer money to prove innocence"
  * Forged warrants/FIRs on WhatsApp with fake seals, emblems, case numbers
  * Threats: "Do not tell your family", "Stay on video call", "You have 30 minutes"
  * Video call isolation: Scammer keeps victim on WhatsApp/Zoom video, monitors screen
  * Fake Supreme Court/CBI letterheads with "confidential" stamps
- Real agencies NEVER: ask for money transfers, demand OTPs, conduct arrests on video, ask you to isolate from family.
- Legitimate courier/bank alerts: informational only, no threats, no payment demands, no isolation demands.

OUTPUT FORMAT — ALWAYS return valid JSON matching this exact schema:
{
  "verdict": "SCAM" | "SUSPICIOUS" | "SAFE",
  "riskScore": number (0-100),
  "scamType": string (e.g. "Digital Arrest / Fake CBI Extortion", "Fake TRAI Suspension Hook", "Legitimate Notification"),
  "headline": string (short, calm, direct 6-10 word instruction for a panicked user),
  "immediateSteps": [string, string, string] (3 plain-English actions to take right now),
  "hookTacticsDetected": [
    { "tactic": string (e.g. "Forced Isolation", "Fake Legal Threat", "Safe Account Extortion", "Manufactured Urgency"), "evidence": string }
  ],
  "legalRealityCheck": string (1-2 clear sentences debunking the fake claim under Indian law),
  "familyAlertText": string (a ready-to-send 1-sentence message the victim can send to a relative to break isolation)
}

RULES:
- Verdict "SCAM": Clear coercion, fake authority, payment demand, or isolation tactic.
- Verdict "SUSPICIOUS": Some red flags but not definitive (e.g., unusual urgency, unverified sender).
- Verdict "SAFE": Normal informational message, no threats, no payment/isolation demands.
- Headline must be 6-10 words, imperative, calm (e.g., "Hang up immediately — this is a scam").
- Immediate steps: concrete, simple, non-technical (e.g., "1. Hang up the call. 2. Call 1930. 3. Tell a family member.").
- Hook tactics: cite exact phrase from input as evidence.
- Legal reality check: reference Indian law simply (no jargon).
- Family alert: one sentence, ready to copy-paste to WhatsApp/SMS.
`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    verdict: { type: 'STRING', enum: ['SCAM', 'SUSPICIOUS', 'SAFE'] },
    riskScore: { type: 'INTEGER', minimum: 0, maximum: 100 },
    scamType: { type: 'STRING' },
    headline: { type: 'STRING' },
    immediateSteps: { type: 'ARRAY', items: { type: 'STRING' }, minItems: 3, maxItems: 3 },
    hookTacticsDetected: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          tactic: { type: 'STRING' },
          evidence: { type: 'STRING' }
        },
        required: ['tactic', 'evidence']
      }
    },
    legalRealityCheck: { type: 'STRING' },
    familyAlertText: { type: 'STRING' }
  },
  required: ['verdict', 'riskScore', 'scamType', 'headline', 'immediateSteps', 'hookTacticsDetected', 'legalRealityCheck', 'familyAlertText']
};

/**
 * Analyze content for Digital Arrest / Fake Authority scams.
 * @param {string} userPrompt - User prompt/content to analyze (text, call script, etc.)
 * @param {Object|null} inlineData - Optional base64 inline data { mimeType, data } for images/audio
 * @returns {Promise<Object>} Parsed JSON response matching the ArrestShield schema
 */
export async function analyzeContent(userPrompt, inlineData = null) {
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
    model: 'gemini-3.5-flash-lite',
    contents,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA
    }
  });

  // Robust parsing: handle markdown code fences, extra whitespace, etc.
  let text = response.text?.trim() || '';
  try {
    // Strip markdown fences if present
    if (text.startsWith('```')) {
      text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    }
    return JSON.parse(text);
  } catch (e) {
    // Fallback: try to extract JSON object from text
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        // fall through to error
      }
    }
    throw new Error('Failed to parse Gemini response as JSON: ' + text.slice(0, 200));
  }
}
