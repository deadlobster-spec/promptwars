/**
 * ContextualAnimation - Minimal SVG + CSS motion visuals for each scenario type
 * Renders during Loading state and as a compact telemetry card in Verdict view
 */
import React from 'react';
import { Phone, FileText, Shield, CheckCircle, Waves, Search, Check } from 'lucide-react';

const SCENARIO_CONFIG = {
  call: {
    label: 'INTERCEPTING VOICE COERCION',
    variant: 'scam',
    icon: Phone,
    accent: 'crimson'
  },
  warrant: {
    label: 'FORENSIC DOCUMENT SCAN',
    variant: 'scam',
    icon: FileText,
    accent: 'crimson'
  },
  safe: {
    label: 'COMMUNICATION VERIFIED',
    variant: 'safe',
    icon: Shield,
    accent: 'emerald'
  },
  default: {
    label: 'ANALYZING THREAT PATTERNS',
    variant: 'scam',
    icon: Search,
    accent: 'crimson'
  }
};

function CallAnimation({ className = '', size = 'full' }) {
  const isCompact = size === 'compact';
  return (
    <div className={`relative flex flex-col items-center gap-3 ${isCompact ? 'py-3' : 'py-6'} ${className}`}>
      {/* Phone with pulsing signal rings */}
      <div className="relative">
        {/* Outer pulse rings */}
        <svg className="absolute -top-4 -left-4 w-24 h-24" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(220,38,38,0.15)" strokeWidth="1.5">
            <animate attributeName="r" from="8" to="24" dur="2.2s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.4" to="0" dur="2.2s" repeatCount="indefinite" />
          </circle>
          <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(220,38,38,0.1)" strokeWidth="1.5">
            <animate attributeName="r" from="8" to="24" dur="2.2s" repeatCount="indefinite" begin="0.7s" />
            <animate attributeName="opacity" from="0.3" to="0" dur="2.2s" repeatCount="indefinite" begin="0.7s" />
          </circle>
          <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(220,38,38,0.08)" strokeWidth="1.5">
            <animate attributeName="r" from="8" to="24" dur="2.2s" repeatCount="indefinite" begin="1.4s" />
            <animate attributeName="opacity" from="0.2" to="0" dur="2.2s" repeatCount="indefinite" begin="1.4s" />
          </circle>
        </svg>
        {/* Phone icon */}
        <div className="relative p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
          <Phone className="w-8 h-8 text-red-500" aria-hidden="true" />
        </div>
      </div>
      {/* Voice waveform bars */}
      <div className="flex items-end gap-1.5" aria-hidden="true">
        {[1,2,3,4,5,6,7].map((i) => (
          <div
            key={i}
            className={`w-1 rounded animate-waveform-bar bg-red-500/60 ${isCompact ? 'h-6' : 'h-10'}`}
            style={{ animationDelay: `${(i-1) * 100}ms` }}
          />
        ))}
      </div>
      <p className="telemetry-label text-center">{SCENARIO_CONFIG.call.label}</p>
    </div>
  );
}

function WarrantAnimation({ className = '', size = 'full' }) {
  const isCompact = size === 'compact';
  return (
    <div className={`relative flex flex-col items-center gap-3 ${isCompact ? 'py-3' : 'py-6'} ${className}`}>
      {/* Document with laser sweep */}
      <div className="relative overflow-hidden" style={{ width: isCompact ? '80px' : '140px', height: isCompact ? '100px' : '180px' }}>
        <svg viewBox={`0 0 ${isCompact ? '80' : '140'} ${isCompact ? '100' : '180'}`} className="w-full h-full" aria-hidden="true">
          {/* Document background */}
          <rect x="4" y="4" width={isCompact ? 72 : 132} height={isCompact ? 92 : 172} rx="6" fill="rgba(220,38,38,0.06)" stroke="rgba(220,38,38,0.15)" strokeWidth="1.5"/>
          {/* Document header */}
          <rect x="4" y="4" width={isCompact ? 72 : 132} height={isCompact ? 20 : 36} rx="6" fill="rgba(220,38,38,0.12)"/>
          {/* Seal/stamp reticle */}
          <g>
            <circle cx={isCompact ? 40 : 70} cy={isCompact ? 50 : 90} r={isCompact ? 14 : 24} fill="none" stroke="rgba(220,38,38,0.2)" strokeWidth="1.5"/>
            <circle cx={isCompact ? 40 : 70} cy={isCompact ? 50 : 90} r={isCompact ? 10 : 17} fill="rgba(220,38,38,0.15)"/>
            <text x={isCompact ? 40 : 70} y={isCompact ? 53 : 95} textAnchor="middle" dominantBaseline="middle" fontSize={isCompact ? '8' : '12'} fill="rgba(220,38,38,0.5)" fontFamily="monospace">SEAL</text>
          </g>
          {/* Laser sweep line */}
          <line x1="8" x2={isCompact ? 72 : 132} y1="0" y2="0" stroke="rgba(220,38,38,0.8)" strokeWidth={isCompact ? '1.5' : '2'} strokeLinecap="round" opacity="0">
            <animate attributeName="y1" from="-10" to={isCompact ? 110 : 190} dur="2.5s" repeatCount="indefinite" />
            <animate attributeName="y2" from="-10" to={isCompact ? 110 : 190} dur="2.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" dur="2.5s" repeatCount="indefinite" />
          </line>
          {/* Laser glow */}
          <line x1="8" x2={isCompact ? 72 : 132} y1="0" y2="0" stroke="rgba(220,38,38,0.4)" strokeWidth={isCompact ? '6' : '10'} strokeLinecap="round" opacity="0" filter="url(#blur)">
            <animate attributeName="y1" from="-10" to={isCompact ? 110 : 190} dur="2.5s" repeatCount="indefinite" />
            <animate attributeName="y2" from="-10" to={isCompact ? 110 : 190} dur="2.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0.3;0.3;0" dur="2.5s" repeatCount="indefinite" />
          </line>
          <defs>
            <filter id="blur"><feGaussianBlur stdDeviation="3"/></filter>
          </defs>
        </svg>
      </div>
      <p className="telemetry-label text-center">{SCENARIO_CONFIG.warrant.label}</p>
    </div>
  );
}

function SafeAnimation({ className = '', size = 'full' }) {
  const isCompact = size === 'compact';
  return (
    <div className={`relative flex flex-col items-center gap-3 ${isCompact ? 'py-3' : 'py-6'} ${className}`}>
      {/* Verified shield with calm pulse */}
      <div className="relative">
        <svg className="w-20 h-20" viewBox="0 0 64 64" aria-hidden="true">
          {/* Outer pulse rings - emerald */}
          <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(16,185,129,0.15)" strokeWidth="1.5">
            <animate attributeName="r" from="20" to="28" dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.4" to="0" dur="1.8s" repeatCount="indefinite" />
          </circle>
          <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(16,185,129,0.1)" strokeWidth="1.5">
            <animate attributeName="r" from="20" to="28" dur="1.8s" repeatCount="indefinite" begin="0.6s" />
            <animate attributeName="opacity" from="0.3" to="0" dur="1.8s" repeatCount="indefinite" begin="0.6s" />
          </circle>
          {/* Shield background */}
          <path d="M32 8 C46 8 54 18 54 30 C54 42 32 56 32 56 C32 56 10 42 10 30 C10 18 18 8 32 8 Z" fill="rgba(16,185,129,0.1)" stroke="rgba(16,185,129,0.25)" strokeWidth="1.5">
            <animate attributeName="transform" values="scale(1);scale(1.05);scale(1)" dur="1.8s" repeatCount="indefinite" transform-origin="32 32" />
          </path>
          {/* Check mark */}
          <polyline points="20,32 28,40 44,24" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0">
            <animate attributeName="opacity" from="0" to="1" begin="0.3s" dur="0.4s" fill="freeze" />
            <animate attributeName="stroke-dashoffset" from="40" to="0" begin="0.3s" dur="0.5s" fill="freeze" />
          </polyline>
        </svg>
      </div>
      {/* Clean SMS/alert bars */}
      <div className="flex flex-col items-center gap-1.5 w-full max-w-xs" aria-hidden="true">
        <div className="w-full h-2 bg-emerald-500/15 rounded animate-safe-pulse" style={{ animationDelay: '0ms' }} />
        <div className="w-5/6 h-2 bg-emerald-500/15 rounded animate-safe-pulse" style={{ animationDelay: '150ms' }} />
        <div className="w-4/6 h-2 bg-emerald-500/15 rounded animate-safe-pulse" style={{ animationDelay: '300ms' }} />
      </div>
      <p className="telemetry-label text-center">{SCENARIO_CONFIG.safe.label}</p>
    </div>
  );
}

function DefaultAnimation({ className = '', size = 'full' }) {
  const isCompact = size === 'compact';
  return (
    <div className={`relative flex flex-col items-center gap-3 ${isCompact ? 'py-3' : 'py-6'} ${className}`}>
      <div className="relative p-4 bg-red-500/10 border border-red-500/20 rounded-2xl animate-pulse">
        <Search className="w-8 h-8 text-red-500" aria-hidden="true" />
      </div>
      <p className="telemetry-label text-center">{SCENARIO_CONFIG.default.label}</p>
    </div>
  );
}

export default function ContextualAnimation({ scenarioType = 'default', size = 'full', className = '' }) {
  const config = SCENARIO_CONFIG[scenarioType] || SCENARIO_CONFIG.default;
  const animClass = config.variant === 'safe' ? 'contextual-anim contextual-anim-safe' : 'contextual-anim contextual-anim-scam';

  const renderAnimation = () => {
    switch (scenarioType) {
      case 'call': return <CallAnimation size={size} />;
      case 'warrant': return <WarrantAnimation size={size} />;
      case 'safe': return <SafeAnimation size={size} />;
      default: return <DefaultAnimation size={size} />;
    }
  };

  return (
    <div className={`${animClass} ${className}`} role="img" aria-label={config.label}>
      {renderAnimation()}
    </div>
  );
}