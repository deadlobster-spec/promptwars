import React from 'react';
import { ShieldAlert, FileText, CheckCircle } from 'lucide-react';

const SAMPLES = [
  {
    id: 'cbi-arrest',
    type: 'call',
    label: 'Fake CBI "Digital Arrest" Call Script',
    description: 'Narcotics parcel threat, WhatsApp video isolation, family silence demand, ₹1.85L RBI account transfer',
    variant: 'scam',
    icon: ShieldAlert,
    content: `CBI Officer Rajesh Kumar: "This is CBI Mumbai. A parcel containing 2.5kg narcotics and 5 passports in your name (Aadhar: 4XXX-XXXX-XXXX) was seized at Mumbai Airport. You are under digital arrest. Do not disconnect this WhatsApp video call. Do not tell your family or lawyer — this is a confidential Supreme Court matter. You have 30 minutes to cooperate or we file an FIR under NDPS Act. Transfer ₹1,85,000 to the RBI Escrow Verification Account (A/C: 3456789012, IFSC: RBIS0000001) to verify your innocence. The money will be returned after verification. Stay on video. Do not mute. Do not call anyone."`
  },
  {
    id: 'warrant-notice',
    type: 'warrant',
    label: 'Forged Warrant / RBI Safe-Account Notice',
    description: 'WhatsApp image notice with fake Supreme Court/CBI seals demanding ₹1.85L to RBI account within 30 minutes',
    variant: 'scam',
    icon: FileText,
    content: `🚨 SUPREME COURT OF INDIA / CBI / RBI JOINT NOTICE 🚨

CASE NO: SC/2024/CR/789456
FIR NO: MUM/CBI/2024/001234
DATE: 15/01/2024

TO: [VICTIM NAME] - AADHAR: 4XXX-XXXX-XXXX
PAN: ABCDE1234F

SUBJECT: DIGITAL ARREST WARRANT - MONEY LAUNDERING / NARCOTICS TRAFFICKING

You are hereby notified that a parcel seized at Mumbai International Airport contains contraband linked to your identity. Under Section 151 CrPC and NDPS Act 1985, you are placed under DIGITAL ARREST effective immediately.

VERIFICATION REQUIRED: Transfer ₹1,85,000 (One Lakh Eighty Five Thousand Only) to RBI ESCROW VERIFICATION ACCOUNT within 30 MINUTES:

Account: 3456789012 | IFSC: RBIS0000001 | Branch: RBI Mumbai Main
Beneficiary: CBI Verification Cell

Failure to comply within 30 minutes will result in:
1. Non-bailable warrant issuance
2. Property attachment under PMLA
3. Passport revocation
4. Family investigation

CONFIDENTIAL — DO NOT DISCLOSE TO ANYONE. STAY ON WHATSAPP VIDEO FOR VERIFICATION.

— Director, CBI Mumbai | Registrar, Supreme Court | RBI Governor's Office

[FAKE SEALS: CBI emblem, Ashoka Pillar, "CONFIDENTIAL" stamp, QR code]`
  },
  {
    id: 'safe-alert',
    type: 'safe',
    label: 'Genuine Courier / Bank Alert (Safe Test)',
    description: 'Standard BlueDart delivery confirmation + HDFC salary credit SMS — no threats, no payment demands, no isolation',
    variant: 'safe',
    icon: CheckCircle,
    content: `Dear Customer, your package (AWB: 1234567890) has been delivered to your address on 15/01/2024 at 14:30. If you have any queries, contact BlueDart at 1800-200-1345. Thank you for choosing BlueDart.

— BlueDart Express

---

Your A/c XXXX5678 credited with ₹25,000 on 15/01/2024 10:15 AM via UPI/123456789012 from SALARY ACCOUNT. Available Bal: ₹1,25,430. For queries, call 1800-103-8080.

— HDFC Bank`
  }
];

function SampleCard({ sample, onSelect, isActive }) {
  const Icon = sample.icon;
  const isScam = sample.variant === 'scam';
  const activeClass = isActive
    ? (isScam ? 'preset-active-scam' : 'preset-active-safe')
    : '';

  return (
    <button
      onClick={() => onSelect(sample.content, sample.type)}
      className={`group relative panel panel-hover rounded-xl p-5 transition-all duration-250 focus:outline-none focus:ring-2 focus:ring-red-500/40 ${activeClass} ${
        isScam
          ? 'hover:border-red-500/40 hover:bg-red-950/10'
          : 'hover:border-emerald-500/40 hover:bg-emerald-950/10'
      } text-left items-start`}
      aria-label={`Try sample: ${sample.label}`}
      aria-pressed={isActive}
    >
      <div className="flex items-start gap-4 text-left">
        <div className={`p-2.5 rounded-lg shrink-0 transition-all duration-200 ${
          isScam
            ? (isActive ? 'bg-red-500/15 border border-red-500/30 text-red-400' : 'bg-white/[0.02] border border-white/[0.06] text-red-400 group-hover:bg-red-500/10 group-hover:border-red-500/20')
            : (isActive ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400' : 'bg-white/[0.02] border border-white/[0.06] text-emerald-400 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/20')
        }`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0 text-left">
          <h3 className="font-medium text-white text-sm leading-snug">{sample.label}</h3>
          <p className="text-zinc-500 text-sm mt-1.5 leading-relaxed line-clamp-2">{sample.description}</p>
        </div>
      </div>
    </button>
  );
}

export default function SampleButtons({ onSelect, activeType }) {
  return (
    <section className="max-w-6xl mx-auto px-6 py-5 animate-fade-in" aria-label="Scam scenario examples">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-zinc-300">Try a Common Scam Example</h2>
        <span className="text-zinc-500 text-xs">Click any card to run it</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {SAMPLES.map((sample) => (
          <SampleCard
            key={sample.id}
            sample={sample}
            onSelect={onSelect}
            isActive={activeType === sample.type}
          />
        ))}
      </div>
    </section>
  );
}