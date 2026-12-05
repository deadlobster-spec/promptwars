# Fraud Shield — 3-Hour Sprint Rules

## Stack
- React (Vite), Tailwind CSS v4, `lucide-react`, `@google/genai` client-side via `src/lib/gemini.js`

## UI Aesthetic
- Dark minimalist: `bg-zinc-950`, crisp `zinc-800` borders
- High-contrast risk badges: Emerald (safe), Amber (suspicious), Red (malicious)
- Clean, uncluttered, demo-ready

## Scope Constraints
- **Zero auth** — no login, no accounts
- **Zero backend servers** — everything client-side
- **Zero database** — no persistence needed
- Instant Vercel deployment ready

## Demo-First Philosophy
- Always include **2–3 one-click "Try Sample" preset buttons** so judges can test core flow in 5 seconds without uploading files
- Samples should cover: safe, suspicious, and malicious cases
- Zero friction to "aha!" moment

## Speed Rules
- Keep components modular and focused
- Avoid over-engineering — ship fast, iterate faster
- **`npm run build` must pass after every major change**
- No lint errors, no type errors, no build warnings

## File Structure
```
src/
├── lib/
│   └── gemini.js          # @google/genai wrapper (analyzeContent)
├── components/            # Reusable UI components
├── App.jsx                # Main app entry
├── main.jsx               # React bootstrap
└── index.css              # @import "tailwindcss"
```

## Gemini Helper Contract
`analyzeContent(systemPrompt, userPrompt, inlineData?)`
- Returns parsed JSON: `{ verdict, riskScore, summary, redFlags[], recommendedAction }`
- `verdict`: 'safe' | 'suspicious' | 'malicious'
- `riskScore`: 0–100 integer
- `inlineData`: optional `{ mimeType, data }` base64 for screenshots/audio

## Color Tokens (Tailwind v4)
- Background: `zinc-950`
- Cards/Borders: `zinc-800` / `zinc-700`
- Text Primary: `zinc-100`
- Text Muted: `zinc-400`
- Safe: `emerald-500` / `emerald-600`
- Suspicious: `amber-500` / `amber-600`
- Malicious: `red-500` / `red-600`
- Accent (CTAs): `cyan-500` / `cyan-600`

## Component Patterns
- RiskBadge: `verdict` → color + label
- SampleButton: one-click preset trigger
- AnalysisCard: result display with verdict, score, flags, action
- FileDropZone: drag-drop + paste for screenshots/audio

## Judging Criteria Alignment
- **Impact**: Real fraud detection (AI voice, deepfake, phishing, social engineering)
- **Innovation**: Novel use of Gemini multimodal (vision + audio + text)
- **Polish**: Dark mode, smooth UX, instant feedback, zero-config demo
- **Presentation**: 30-second pitch → 2-min demo → Q&A ready