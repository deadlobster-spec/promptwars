import { Shield, Search, Brain, FileText, Eye, Mic } from 'lucide-react';

const STEPS = [
  { icon: FileText, label: 'Reading your input...' },
  { icon: Eye, label: 'Scanning for fake emblems & legal jargon...' },
  { icon: Mic, label: 'Analyzing vocal coercion patterns...' },
  { icon: Brain, label: 'Matching against Indian Digital Arrest tactics...' },
  { icon: Shield, label: 'Generating verdict & legal reality check...' },
  { icon: Search, label: 'Finalizing panic-breaker guidance...' }
];

export default function LoadingState() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12" role="status" aria-live="polite" aria-label="Analyzing evidence">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-8 animate-fade-in">
        <div className="relative">
          <div className="w-24 h-24 mx-auto relative">
            <svg className="w-full h-full text-cyan-500/20" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" strokeWidth="8" />
            </svg>
            <svg className="absolute inset-0 w-full h-full text-cyan-500 animate-spin" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" strokeWidth="8" strokeDasharray="283" strokeDashoffset="0" strokeLinecap="round" />
            </svg>
            <Shield className="absolute inset-0 w-12 h-12 mx-auto my-auto text-cyan-500" aria-hidden="true" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-white mb-2">Analyzing Coercion Patterns &amp; Legal Red Flags</h2>
          <p className="text-zinc-400">This takes 10–20 seconds. Please wait...</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left max-w-2xl mx-auto">
          {STEPS.map((step, i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-zinc-950 border border-zinc-800 rounded-xl animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-lg shrink-0">
                <step.icon className="w-5 h-5 text-cyan-400" aria-hidden="true" />
              </div>
              <span className="text-zinc-300 text-sm font-medium">{step.label}</span>
            </div>
          ))}
        </div>
        <p className="text-zinc-600 text-xs">
          Runs entirely in your browser · No data stored · Powered by Gemini 2.5 Flash
        </p>
      </div>
    </div>
  );
}