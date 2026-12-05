import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12" role="alert" aria-live="assertive">
      <div className="bg-zinc-900 border border-red-500/30 rounded-2xl p-8 text-center space-y-6 animate-fade-in">
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl w-fit mx-auto">
          <AlertCircle className="w-8 h-8 text-red-400" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-red-300 mb-2">Analysis Failed</h2>
          <p className="text-zinc-400 max-w-full mx-auto break-all">{message}</p>
        </div>
        <button
          onClick={onRetry}
          className="px-6 py-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl font-medium hover:bg-red-500/20 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/50 flex items-center gap-2 mx-auto"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Try Again
        </button>
        <p className="text-zinc-600 text-xs">
          If this persists, check your API key in .env.local or try a different input.
        </p>
      </div>
    </div>
  );
}