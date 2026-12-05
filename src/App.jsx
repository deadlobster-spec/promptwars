function App() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-medium tracking-tight text-white">
            Fraud Shield
          </h1>
          <p className="text-zinc-400 text-lg md:text-xl">
            Fighting AI-Powered Scams
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-emerald-400 text-sm font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Tailwind v4 Active
          </div>

          <p className="text-zinc-400">
            Foundation scaffolded and ready for the 3-hour sprint.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-4 text-sm">
            <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4">
              <p className="text-zinc-500 mb-1">Stack</p>
              <p className="text-zinc-200 font-mono">Vite + React + Tailwind v4</p>
            </div>
            <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4">
              <p className="text-zinc-500 mb-1">AI</p>
              <p className="text-zinc-200 font-mono">@google/genai (gemini-2.5-flash)</p>
            </div>
            <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4">
              <p className="text-zinc-500 mb-1">Icons</p>
              <p className="text-zinc-200 font-mono">lucide-react</p>
            </div>
          </div>
        </div>

        <p className="text-zinc-600 text-sm">
          <span className="font-mono text-zinc-500">npm run dev</span> to start building
        </p>
      </div>
    </div>
  )
}

export default App