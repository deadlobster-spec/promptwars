import { Zap } from 'lucide-react';

const SAMPLES = [
  {
    id: 'cbi-arrest',
    label: '1. Fake CBI "Digital Arrest" Call Script',
    description: 'Threatening narcotics parcel linkage, WhatsApp video isolation, family silence demand',
    content: `CBI Officer Rajesh Kumar: "This is CBI Mumbai. A parcel containing 2.5kg narcotics and 5 passports in your name (Aadhar: 4XXX-XXXX-XXXX) was seized at Mumbai Airport. You are under digital arrest. Do not disconnect this WhatsApp video call. Do not tell your family or lawyer — this is a confidential Supreme Court matter. You have 30 minutes to cooperate or we file an FIR under NDPS Act. Transfer ₹1,85,000 to the RBI Escrow Verification Account (A/C: 3456789012, IFSC: RBIS0000001) to verify your innocence. The money will be returned after verification. Stay on video. Do not mute. Do not call anyone."`
  },
  {
    id: 'warrant-notice',
    label: '2. Forged Warrant / RBI Safe-Account Notice',
    description: 'WhatsApp image notice demanding ₹1,85,000 to RBI account within 30 minutes',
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
    label: '3. Genuine Courier / Bank Alert (Safe Test)',
    description: 'Normal delivery/bank SMS with no coercion or payment demand',
    content: `Dear Customer, your package (AWB: 1234567890) has been delivered to your address on 15/01/2024 at 14:30. If you have any queries, contact BlueDart at 1800-200-1345. Thank you for choosing BlueDart.

— BlueDart Express

---

Your A/c XXXX5678 credited with ₹25,000 on 15/01/2024 10:15 AM via UPI/123456789012 from SALARY ACCOUNT. Available Bal: ₹1,25,430. For queries, call 1800-103-8080.

— HDFC Bank`
  }
];

export default function SampleButtons({ onSelect }) {
  return (
    <section className="max-w-5xl mx-auto px-4 py-6" aria-label="Live demo scenarios">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-medium text-zinc-300">One-Click Live Demo Scenarios</h2>
        <span className="text-xs text-zinc-500 flex items-center gap-1">
          <Zap className="w-3 h-3" aria-hidden="true" />
          Click any button to instantly test
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {SAMPLES.map((sample) => (
          <button
            key={sample.id}
            onClick={() => onSelect(sample.content)}
            className="group relative p-4 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 hover:bg-zinc-800/50 transition-all duration-200 text-left focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            aria-label={`Try sample: ${sample.label}`}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-lg shrink-0">
                <Zap className="w-5 h-5 text-cyan-400" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-white text-sm group-hover:text-cyan-300 transition-colors">
                  {sample.label}
                </p>
                <p className="text-zinc-500 text-xs mt-1 line-clamp-2">{sample.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}