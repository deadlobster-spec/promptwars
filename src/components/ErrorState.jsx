import React from 'react';
import { AlertCircle, RefreshCw, Terminal } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12" role="alert" aria-live="assertive">
      <div className="tactical-panel bg-red-950/20 border-red-500/40 rounded-xl p-8 text-center space-y-6 animate-slide-down-fade">
        <div className="p-3 bg-red-500/15 border border-red-500/40 rounded-lg w-fit mx-auto">
          <AlertCircle className="w-8 h-8 text-red-400" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 text-xs font-mono text-red-400 uppercase tracking-wider">
            <Terminal className="w-4 h-4" aria-hidden="true" />
            <span>SYSTEM ERROR</span>
            <span className="text-zinc-500">//</span>
            <span>CODE 0xFAIL</span>
          </div>
          <h2 className="text-lg font-semibold text-red-300">ANALYSIS FAILED</h2>
        </div>
        <div className="bg-black/40 border border-red-500/30 rounded-lg p-4 max-w-2xl mx-auto">
          <p className="text-zinc-300 text-sm font-mono break-all max-w-full">{message}</p>
        </div>
        <button
          onClick={onRetry}
          className="cta-primary px-6 py-3 rounded-lg flex items-center gap-2 mx-auto w-fit"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>RETRY ANALYSIS</span>
        </button>
        <p className="text-zinc-600 text-xs font-mono tracking-wider">
          IF PERSISTENT: VERIFY API KEY IN .ENV.LOCAL OR TRY ALTERNATE INPUT
        </p>
      </div>
    </div>
  );
}