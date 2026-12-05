import { useState, useEffect, useCallback } from 'react';
import { Volume2, VolumeX, Copy, TriangleAlert, CircleCheck, AlertTriangle, Gavel, MessageSquare, X, Phone, Shield, Check } from 'lucide-react';
import ContextualAnimation from './ContextualAnimation';

function RiskMeter({ riskScore, isScam }) {
  const color = isScam ? 'from-red-500 to-red-400' : 'from-emerald-500 to-emerald-400';
  return (
    <div className="w-full h-4 bg-black/40 rounded-lg overflow-hidden relative" role="progressbar" aria-valuenow={riskScore} aria-valuemin={0} aria-valuemax={100} aria-label={`Risk score ${riskScore} out of 100`}>
      <div
        className={`risk-bar-fill bg-gradient-to-r ${color} relative`}
        style={{ '--risk-width': `${riskScore}%` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" style={{ animationDuration: '2s' }} />
      </div>
      <div className="absolute top-0 right-0 h-full w-px bg-white/30" style={{ left: `${riskScore}%` }} />
    </div>
  );
}

function SpeakButton({ text, isSpeaking, onToggle, isScam }) {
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
      className={`btn-accessible w-full rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500/40 ${
        isSpeaking
          ? 'bg-red-500/15 border border-red-500/40 text-red-300 hover:bg-red-500/25'
          : isScam
            ? 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-500/50'
            : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/50'
      }`}
      aria-label={isSpeaking ? 'Stop listening' : 'Listen to advice'}
      aria-pressed={isSpeaking}
    >
      {isSpeaking ? <VolumeX className="w-5 h-5 shrink-0" /> : <Volume2 className="w-5 h-5 shrink-0" />}
      <span>{isSpeaking ? 'Stop Listening' : 'Listen to Advice'}</span>
    </button>
  );
}

function CopyButton({ text, label, onCopied, isScam }) {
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
      className={`btn-accessible w-full rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500/40 ${
        copied
          ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
          : isScam
            ? 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-500/50'
            : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/50'
      }`}
      aria-label={copied ? 'Copied to clipboard' : `Copy ${label}`}
    >
      <Copy className="w-5 h-5 shrink-0" />
      <span>{copied ? 'Copied — Send to Family' : `Copy Message for Family`}</span>
    </button>
  );
}

function VerdictHero({ result, isScam, isSafe, isSuspicious }) {
  const panelBorder = isScam ? 'border-red-500/35' : isSafe ? 'border-emerald-500/35' : 'border-amber-500/35';
  const panelBg = isScam ? 'bg-red-950/20' : isSafe ? 'bg-emerald-950/20' : 'bg-amber-950/20';
  const badgeBg = isScam ? 'bg-red-500/12 border-red-500/35 text-red-300' : isSafe ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300' : 'bg-amber-500/12 border-amber-500/35 text-amber-300';
  const statusText = isScam ? 'SCAM ALERT' : isSafe ? 'LOOKS SAFE' : 'BE CAREFUL';
  const statusIcon = isScam ? TriangleAlert : isSafe ? CircleCheck : AlertTriangle;
  const statusIconColor = isScam ? 'text-red-400' : isSafe ? 'text-emerald-400' : 'text-amber-400';
  const headlineColor = isScam ? 'text-red-200' : isSafe ? 'text-emerald-200' : 'text-amber-200';
  const iconBg = isScam ? 'bg-red-500/12 border-red-500/25' : isSafe ? 'bg-emerald-500/12 border-emerald-500/25' : 'bg-amber-500/12 border-amber-500/25';

  return (
    <div className={`panel ${panelBg} ${panelBorder} rounded-xl p-5 mb-4 animate-slide-down-fade`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-xl ${iconBg}`}>
            <statusIcon className={`w-6 h-6 ${statusIconColor}`} aria-hidden="true" />
          </div>
          <div>
            <span className={`inline-block ${badgeBg} px-3 py-1 rounded-full text-sm font-semibold mb-2`}>
              {statusText}
            </span>
            <h2 className={`${headlineColor} text-xl font-semibold leading-snug max-w-xl`}>{result.headline}</h2>
          </div>
        </div>
        <div className="flex items-center gap-4 sm:ml-auto">
          <div className="w-48">
            <RiskMeter riskScore={result.riskScore} isScam={isScam || isSuspicious} />
            <div className="flex justify-between mt-2 text-sm">
              <span className="text-zinc-500">Risk Score</span>
              <span className={`font-bold ${isScam ? 'text-red-300' : isSafe ? 'text-emerald-300' : 'text-amber-300'}`}>{result.riskScore}/100</span>
            </div>
          </div>
          <span className={`inline-block ${badgeBg} px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap`}>
            {result.scamType}
          </span>
        </div>
      </div>
    </div>
  );
}

function EmergencyStrip({ isScam }) {
  if (!isScam) return null;

  return (
    <div className="emergency-strip p-4 rounded-lg animate-fade-in mb-4" role="alert" aria-live="assertive">
      <div className="flex items-center gap-2 mb-2">
        <TriangleAlert className="w-5 h-5 text-red-400" />
        <span className="text-sm font-semibold text-red-300">Emergency — Do This Now</span>
      </div>
      <div className="flex flex-wrap gap-2 text-sm font-medium">
        <span className="bg-red-500/18 border border-red-500/35 text-red-200 px-3 py-2 rounded font-semibold">Hang Up Immediately</span>
        <a href="tel:1930" className="helpline-btn bg-red-500/18 border border-red-500/35 text-red-200 hover:bg-red-500/25 transition-colors">Call 1930 Helpline</a>
        <span className="bg-red-500/12 border border-red-500/30 text-red-300 px-3 py-2 rounded">Contact Family</span>
        <span className="bg-red-500/12 border border-red-500/30 text-red-300 px-3 py-2 rounded">Do Not Transfer Money</span>
      </div>
    </div>
  );
}

function ImmediateSteps({ steps, isScam }) {
  const accentBg = isScam ? 'bg-red-500/12 border-red-500/30 text-red-400' : 'bg-emerald-500/12 border-emerald-500/30 text-emerald-400';
  const icon = isScam ? TriangleAlert : CircleCheck;
  const iconColor = isScam ? 'text-red-400' : 'text-emerald-400';

  return (
    <div className="panel rounded-lg p-5 space-y-3 animate-fade-in" style={{ animationDelay: '100ms' }} role="list" aria-label="Immediate steps to take">
      <div className="flex items-center gap-2">
        <icon className={`w-5 h-5 ${iconColor}`} />
        <h3 className="text-white font-medium text-base">What to Do Right Now</h3>
      </div>
      <ol className="space-y-3" role="list">
        {steps.map((step, i) => (
          <li key={i} className="flex gap-3" role="listitem">
            <span className={`flex-shrink-0 w-8 h-8 rounded-full ${accentBg} flex items-center justify-center font-bold text-base`}>
              {i + 1}
            </span>
            <p className="text-zinc-100 text-base leading-relaxed pt-0.5">{step}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function RedFlagsList({ tactics, isScam }) {
  if (!tactics || tactics.length === 0) return null;

  return (
    <div className="panel rounded-lg p-5 space-y-3 animate-fade-in" style={{ animationDelay: '200ms' }} role="list" aria-label="Scam warning signs found">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-amber-400" />
        <h3 className="text-white font-medium text-base">Warning Signs We Found</h3>
      </div>
      <p className="text-zinc-500 text-sm mb-2">These are the tricks scammers use to pressure you:</p>
      <ul className="space-y-2" role="list">
        {tactics.map((tactic, i) => (
          <li key={i} className="accent-hairline bg-black/30 border border-white/[0.06] rounded-r-lg p-4 transition-colors hover:border-red-500/30 animate-fade-in" style={{ animationDelay: `${300 + i * 40}ms` }} role="listitem">
            <p className="font-medium text-white text-base mb-1">{tactic.tactic}</p>
            <p className="text-zinc-400 text-sm leading-relaxed">"{tactic.evidence}"</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LegalRealityCheck({ text, isScam }) {
  const borderColor = isScam ? 'border-red-500/25' : 'border-emerald-500/25';
  const textColor = isScam ? 'text-red-300' : 'text-emerald-300';

  return (
    <div className="panel rounded-lg p-5 animate-fade-in" style={{ animationDelay: '300ms' }} role="region" aria-label="What the law says">
      <div className="flex items-center gap-2 mb-3">
        <Gavel className={`w-5 h-5 ${isScam ? 'text-red-400' : 'text-emerald-400'}`} />
        <h3 className="text-white font-medium text-base">What the Law Says</h3>
      </div>
      <div className={`bg-black/30 ${borderColor} rounded-lg p-4`}>
        <p className={`text-base leading-relaxed ${textColor}`}>{text}</p>
      </div>
      <p className="text-zinc-500 text-sm mt-3">
        Key fact: There is no such thing as "digital arrest" in Indian law. Police, CBI, ED, RBI, or TRAI never arrest you on a video call, never ask for money transfers, never ask for OTPs, and never tell you not to call your family.
      </p>
    </div>
  );
}

function FamilyAlertCard({ text, onCopied, isScam, scenarioType }) {
  return (
    <div className={`panel ${isScam ? 'contextual-anim-scam' : 'contextual-anim-safe'} rounded-xl p-5 animate-fade-in`} style={{ animationDelay: '100ms' }} role="region" aria-label="Text a family member">
      {/* Compact Contextual Animation */}
      <div className="mb-4">
        <ContextualAnimation scenarioType={scenarioType} size="compact" />
      </div>

      <div className="flex items-center gap-2 mb-3">
        <MessageSquare className={`w-5 h-5 ${isScam ? 'text-cyan-400' : 'text-emerald-400'}`} />
        <h3 className="text-white font-medium text-base">Text a Family Member Right Now</h3>
      </div>
      <p className="text-zinc-400 text-sm mb-4">Scammers try to keep you alone on the call. Send this message to someone you trust.</p>
      <div className="bg-black/30 border border-white/[0.06] rounded-lg p-4 mb-4">
        <p className="text-white text-base leading-relaxed whitespace-pre-wrap">"{text}"</p>
      </div>
      <CopyButton text={text} label="FAMILY ALERT" onCopied={onCopied} isScam={isScam} />
    </div>
  );
}

function AudioGuidanceCard({ speakText, isSpeaking, onToggle, isScam }) {
  return (
    <div className="panel rounded-xl p-5 animate-fade-in" style={{ animationDelay: '50ms' }} role="region" aria-label="Audio guidance">
      <div className="flex items-center gap-2 mb-4">
        <Volume2 className="w-5 h-5 text-zinc-400" />
        <h3 className="text-white font-medium text-base">Listen to Advice</h3>
      </div>
      <p className="text-zinc-400 text-sm mb-4">Calm, step-by-step verbal instructions for what to do immediately.</p>
      <SpeakButton text={speakText} isSpeaking={isSpeaking} onToggle={onToggle} isScam={isScam} />
    </div>
  );
}

export default function VerdictPanel({ result, onNewAnalysis, scenarioType = 'default' }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [familyAlertCopied, setFamilyAlertCopied] = useState(false);

  const isScam = result.verdict === 'SCAM';
  const isSafe = result.verdict === 'SAFE';
  const isSuspicious = result.verdict === 'SUSPICIOUS';

  const speakText = `${result.headline}. ${result.immediateSteps.join('. ')}. ${result.legalRealityCheck}`;

  const handleFamilyAlertCopied = () => {
    setFamilyAlertCopied(true);
    setTimeout(() => setFamilyAlertCopied(false), 3000);
  };

  return (
    <section className="max-w-6xl mx-auto px-6 pb-8" aria-label="Analysis results" role="region" aria-live="polite">
      <div className="lg:grid lg:grid-cols-12 lg:gap-5">
        {/* LEFT COLUMN - 8/12 */}
        <div className="lg:col-span-8 space-y-4">
          <VerdictHero result={result} isScam={isScam} isSafe={isSafe} isSuspicious={isSuspicious} />
          <EmergencyStrip isScam={isScam} />
          <ImmediateSteps steps={result.immediateSteps} isScam={isScam || isSuspicious} />
          <RedFlagsList tactics={result.hookTacticsDetected} isScam={isScam || isSuspicious} />
          <LegalRealityCheck text={result.legalRealityCheck} isScam={isScam || isSuspicious} />
        </div>

        {/* RIGHT COLUMN - 4/12 */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <FamilyAlertCard
            text={result.familyAlertText}
            onCopied={handleFamilyAlertCopied}
            isScam={isScam || isSuspicious}
            scenarioType={scenarioType}
          />
          <AudioGuidanceCard
            speakText={speakText}
            isSpeaking={isSpeaking}
            onToggle={setIsSpeaking}
            isScam={isScam || isSuspicious}
          />
        </div>
      </div>

      {/* New Analysis Button - full width on mobile, centered on desktop */}
      <div className="mt-6 lg:mt-8 text-center animate-fade-in" style={{ animationDelay: '400ms' }}>
        <button
          onClick={onNewAnalysis}
          className="btn-accessible bg-white/[0.02] border border-white/[0.06] text-zinc-300 hover:bg-white/5 hover:border-white/10"
        >
          <X className="w-5 h-5 inline mr-2" />
          Check Another Message
        </button>
      </div>
    </section>
  );
}