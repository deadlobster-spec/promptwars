import React from 'react';
import { Shield, Search, Loader2 } from 'lucide-react';
import ContextualAnimation from './ContextualAnimation';

const PROGRESS_STEPS = [
  { label: 'Reading your message...' },
  { label: 'Checking for scam tactics...' },
  { label: 'Looking for fake details...' },
  { label: 'Comparing with known scams...' },
  { label: 'Preparing your result...' }
];

const SCENARIO_CAPTIONS = {
  call: 'Checking call for scam tactics...',
  warrant: 'Checking document for fake details...',
  safe: 'Message looks genuine',
  default: 'Analyzing your input...'
};

export default function LoadingState({ scenarioType = 'default' }) {
  const caption = SCENARIO_CAPTIONS[scenarioType] || SCENARIO_CAPTIONS.default;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10" role="status" aria-live="polite" aria-label="Analyzing evidence">
      <div className="panel rounded-xl overflow-hidden animate-slide-down-fade" style={{ minHeight: '420px' }}>
        {/* Contextual Animation - Full width visual */}
        <div className="border-b border-white/[0.06] bg-black/20 px-6 py-6">
          <ContextualAnimation scenarioType={scenarioType} size="full" />
          <p className="text-center text-zinc-400 text-sm mt-3 font-medium">{caption}</p>
        </div>

        {/* Progress & Telemetry */}
        <div className="p-6 space-y-6">
          <div className="text-center mb-2">
            <h2 className="text-base font-semibold text-white mb-1">Checking for Scams</h2>
            <p className="text-zinc-500 text-sm">This takes about 10–20 seconds</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-zinc-500 w-28 shrink-0">Current step</span>
              <span id="telemetry-text" className="text-sm text-zinc-400 flex-1 text-left" aria-live="polite" aria-atomic="true">
                Reading your message...
              </span>
            </div>
            <div className="risk-bar-track">
              <div className="risk-bar-fill bg-gradient-to-r from-red-500 to-red-400" style={{ '--risk-width': '0%' }} id="progress-bar" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PROGRESS_STEPS.map((step, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-black/20 border border-white/[0.06] rounded-lg animate-slide-up" style={{ animationDelay: `${i * 70}ms` }}>
                <div className="p-2 bg-red-500/10 border border-red-500/20 rounded-lg shrink-0">
                  <Shield className="w-4 h-4 text-red-400" aria-hidden="true" />
                </div>
                <span className="text-zinc-300 text-sm">{step.label}</span>
              </div>
            ))}
          </div>

          <p className="text-center text-zinc-500 text-sm mt-6 border-t border-white/[0.04] pt-6">
            Private · Nothing is saved · Powered by Gemini 3.5 Flash Lite
          </p>
        </div>
      </div>
    </div>
  );
}