import React from 'react';
import { Shield, Phone } from 'lucide-react';

export default function TopBar() {
  return (
    <header className="w-full border-b border-white/[0.06] bg-black/50 backdrop-blur-md sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-white/[0.02] border border-white/[0.06] rounded-xl">
            <Shield className="w-5 h-5 text-red-500" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white tracking-tight">ArrestShield</h1>
            <p className="text-sm text-zinc-400">Instant Scam Check</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/[0.02] border border-white/[0.06] rounded-lg text-sm text-zinc-400">
            <span>Free</span>
            <span className="text-zinc-600">•</span>
            <span>Private</span>
            <span className="text-zinc-600">•</span>
            <span>No Sign-Up</span>
          </div>
          <a
            href="tel:1930"
            className="helpline-btn"
            aria-label="Call India Cyber Helpline 1930"
          >
            <Phone className="w-5 h-5" aria-hidden="true" />
            <span>Call 1930 Helpline</span>
          </a>
        </div>
      </div>
    </header>
  );
}