import { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, VolumeX, Copy, Check, AlertTriangle, Shield, Gavel, MessageSquare, X } from 'lucide-react';

const VERDICT_STYLES = {
  SCAM: {
    banner: 'border-red-500/50 bg-red-950/40',
    badge: 'bg-red-500/10 border-red-500/30 text-red-400',
    iconBg: 'bg-red-500/10 border-red-500/30',
    iconColor: 'text-red-400',
    headlineColor: 'text-red-300',
    meterColor: 'bg-red-500',
    meterBg: 'bg-red-500/20'
  },
  SUSPICIOUS: {
    banner: 'border-amber-500/50 bg-amber-950/40',
    badge: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    iconBg: 'bg-amber-500/10 border-amber-500/30',
    iconColor: 'text-amber-400',
    headlineColor: 'text-amber-300',
    meterColor: 'bg-amber-500',
    meterBg: 'bg-amber-500/20'
  },
  SAFE: {
    banner: 'border-emerald-500/50 bg-emerald-950/40',
    badge: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    iconBg: 'bg-emerald-500/10 border-emerald-500/30',
    iconColor: 'text-emerald-400',
    headlineColor: 'text-emerald-300',
    meterColor: 'bg-emerald-500',
    meterBg: 'bg-emerald-500/20'
  }
};

const VERDICT_ICONS = {
  SCAM: AlertTriangle,
  SUSPICIOUS: Shield,
  SAFE: Check
};

function RiskMeter({ riskScore, meterColor, meterBg }) {
  return (
    <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden" role="progressbar" aria-valuenow={riskScore} aria-valuemin={0} aria-valuemax={100} aria-label={`Risk score ${riskScore} out of 100`}>
      <div
        className={`${meterColor} h-full rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${riskScore}%` }}
      />
    </div>
  );
}

function SpeakButton({ text, isSpeaking, onToggle }) {
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  useEffect(() => {
    const loadVoices = () => {
      if (window.speechSynthesis.getVoices().length > 0) {
        setVoicesLoaded(true);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  const speak = useCallback((textToSpeak) => {
    if (!window.speechSynthesis || !voicesLoaded) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'en-IN';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('India') || v.name.includes('Google') || v.name.includes('Microsoft')));
    if (preferredVoice) utterance.voice = preferredVoice;
    window.speechSynthesis.speak(utterance);
  }, [voicesLoaded]);

  const handleToggle = () => {
    if (isSpeaking) {
      window.speechSynthesis?.cancel();
      onToggle(false);
    } else {
      speak(text);
      onToggle(true);
    }
  };

  useEffect(() => {
    if (!isSpeaking) return;
    const check = setInterval(() => {
      if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
        onToggle(false);
      }
    }, 500);
    return () => clearInterval(check);
  }, [isSpeaking, onToggle]);

  return (
    <button
      onClick={handleToggle}
      disabled={!voicesLoaded || !text}
      className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-base transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${
        isSpeaking
          ? 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20'
          : 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20'
      }`}
      aria-label={isSpeaking ? 'Stop listening to guidance' : 'Listen to guidance'}
      aria-pressed={isSpeaking}
    >
      {isSpeaking ? (
        <VolumeX className="w-5 h-5 shrink-0" aria-hidden="true" />
      ) : (
        <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
      )}
      <span>{isSpeaking ? 'Stop' : 'Listen to Guidance'}</span>
    </button>
  );
}

function CopyButton({ text, label, onCopied }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Copy failed:', e);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-base transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${
        copied
          ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
          : 'bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:border-zinc-600'
      }`}
      aria-label={copied ? 'Copied to clipboard' : `Copy ${label}`}
    >
      <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span>{copied ? 'Copied — Send to Family Now' : `Copy ${label}`}</span>
    </button>
  );
}

function ImmediateSteps({ steps }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4" role="list" aria-label="Immediate steps to take">
      <h3 className="flex items-center gap-2 text-white font-medium text-lg">
        <Shield className="w-5 h-5 text-cyan-400" aria-hidden="true" />
        3 Immediate Steps
      </h3>
      <ol className="space-y-4" role="list">
        {steps.map((step, i) => (
          <li key={i} className="flex gap-4" role="listitem">
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center font-bold text-lg">
              {i + 1}
            </span>
            <p className="text-zinc-100 text-base leading-relaxed pt-1">{step}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function HookTacticsBreakdown({ tactics }) {
  if (!tactics || tactics.length === 0) return null;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4" role="list" aria-label="Psychological manipulation tactics detected">
      <h3 className="flex items-center gap-2 text-white font-medium text-lg">
        <AlertTriangle className="w-5 h-5 text-amber-400" aria-hidden="true" />
        Psychological Hook Breakdown
      </h3>
      <p className="text-zinc-400 text-sm">These manipulation tactics were detected in your input:</p>
      <ul className="space-y-3" role="list">
        {tactics.map((tactic, i) => (
          <li key={i} className="bg-zinc-950 border border-zinc-800 rounded-lg p-4" role="listitem">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg shrink-0">
                <AlertTriangle className="w-4 h-4 text-amber-400" aria-hidden="true" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-white text-base">{tactic.tactic}</p>
                <p className="text-zinc-400 text-sm mt-1 italic">"{tactic.evidence}"</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LegalRealityCheck({ text }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6" role="region" aria-label="Indian law reality check">
      <h3 className="flex items-center gap-2 text-white font-medium text-lg mb-3">
        <Gavel className="w-5 h-5 text-emerald-400" aria-hidden="true" />
        Indian Law Reality Check
      </h3>
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4">
        <p className="text-emerald-300 text-base leading-relaxed">{text}</p>
      </div>
      <p className="text-zinc-500 text-xs mt-3">
        Key facts: No "digital arrest" exists in Indian law. Police/CBI/ED/RBI/TRAI never arrest on video calls, ask for money transfers, demand OTPs, or tell you not to inform family.
      </p>
    </div>
  );
}

function FamilyAlert({ text, onCopied }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6" role="region" aria-label="Family alert message">
      <h3 className="flex items-center gap-2 text-white font-medium text-lg mb-3">
        <MessageSquare className="w-5 h-5 text-cyan-400" aria-hidden="true" />
        Break the Isolation — Send This to Family
      </h3>
      <p className="text-zinc-400 text-sm mb-4">Scammers forbid you from telling anyone. Sending this message breaks their control instantly.</p>
      <div className="bg-zinc-950 border border-zinc-700 rounded-lg p-4 mb-4">
        <p className="text-white text-base leading-relaxed whitespace-pre-wrap">"{text}"</p>
      </div>
      <CopyButton text={text} label="Family Alert" onCopied={onCopied} />
    </div>
  );
}

export default function VerdictPanel({ result, onNewAnalysis }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [familyAlertCopied, setFamilyAlertCopied] = useState(false);

  const styles = VERDICT_STYLES[result.verdict] || VERDICT_STYLES.SAFE;
  const Icon = VERDICT_ICONS[result.verdict] || Check;

  const speakText = `${result.headline}. ${result.immediateSteps.join('. ')}. ${result.legalRealityCheck}`;

  const handleFamilyAlertCopied = () => {
    setFamilyAlertCopied(true);
    setTimeout(() => setFamilyAlertCopied(false), 3000);
  };

  return (
    <section className="max-w-5xl mx-auto px-4 pb-8" aria-label="Analysis results" role="region" aria-live="polite">
      <div className={`${styles.banner} border rounded-2xl p-6 mb-6 animate-fade-in`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`${styles.iconBg} p-3 rounded-xl`}>
              <Icon className={`${styles.iconColor} w-7 h-7`} aria-hidden="true" />
            </div>
            <div>
              <span className={`${styles.badge} px-4 py-1.5 rounded-full text-lg font-semibold uppercase tracking-wide`}>
                {result.verdict}
              </span>
              <p className={`${styles.headlineColor} text-xl font-medium mt-2 max-w-2xl`}>{result.headline}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 sm:ml-auto">
            <div className="w-48">
              <RiskMeter riskScore={result.riskScore} meterColor={styles.meterColor} meterBg={styles.meterBg} />
              <p className="text-right text-zinc-400 text-sm mt-1">Risk Score: <span className="text-white font-bold">{result.riskScore}/100</span></p>
            </div>
            <span className={`${styles.badge} px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap`}>
              {result.scamType}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-6 flex flex-wrap gap-4">
        <SpeakButton text={speakText} isSpeaking={isSpeaking} onToggle={setIsSpeaking} />
        <FamilyAlert text={result.familyAlertText} onCopied={handleFamilyAlertCopied} />
      </div>

      <ImmediateSteps steps={result.immediateSteps} />

      <HookTacticsBreakdown tactics={result.hookTacticsDetected} />

      <LegalRealityCheck text={result.legalRealityCheck} />

      <div className="mt-6 text-center">
        <button
          onClick={onNewAnalysis}
          className="px-6 py-3 bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-xl font-medium hover:bg-zinc-700 hover:border-zinc-600 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
        >
          <X className="w-4 h-4 inline mr-2" aria-hidden="true" />
          Start New Check
        </button>
      </div>
    </section>
  );
}