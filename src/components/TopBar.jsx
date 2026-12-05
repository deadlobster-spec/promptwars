import { Shield } from 'lucide-react';

export default function TopBar() {
  return (
    <header className="w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
            <Shield className="w-6 h-6 text-emerald-400" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-white tracking-tight">ArrestShield</h1>
            <p className="text-zinc-400 text-sm">Instant Digital Arrest &amp; Fake Authority Check</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="tel:1930"
            className="px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors whitespace-nowrap"
            aria-label="Call India Cyber Helpline 1930"
          >
            India Cyber Helpline: 1930
          </a>
        </div>
      </div>
    </header>
  );
}