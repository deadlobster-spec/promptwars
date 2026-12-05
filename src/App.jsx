import { useState, useCallback, useRef, useEffect } from 'react';
import { analyzeContent } from './lib/gemini';
import TopBar from './components/TopBar';
import SampleButtons from './components/SampleButtons';
import InputTabs from './components/InputTabs';
import VerdictPanel from './components/VerdictPanel';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';

const INITIAL_TEXT = '';

function App() {
  const [activeTab, setActiveTab] = useState('text');
  const [textValue, setTextValue] = useState(INITIAL_TEXT);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [phase, setPhase] = useState('idle');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [lastAnalyzedInput, setLastAnalyzedInput] = useState(null);
  const [activeScenarioType, setActiveScenarioType] = useState('default');
  const fileInputRef = useRef(null);
  const audioInputRef = useRef(null);
  const mainRef = useRef(null);
  const loadingRef = useRef(null);
  const verdictRef = useRef(null);

  // Manage body class for ambient radial glow
  useEffect(() => {
    const body = document.body;
    body.classList.remove('state-idle', 'state-scanning', 'state-scam', 'state-safe');
    if (phase === 'analyzing') {
      body.classList.add('state-scanning');
    } else if (phase === 'result' && result) {
      if (result.verdict === 'SCAM' || result.verdict === 'SUSPICIOUS') {
        body.classList.add('state-scam');
      } else {
        body.classList.add('state-safe');
      }
    } else {
      body.classList.add('state-idle');
    }
    return () => {
      body.classList.remove('state-idle', 'state-scanning', 'state-scam', 'state-safe');
    };
  }, [phase, result]);

  // Auto-scroll to loading/verdict when phase changes
  useEffect(() => {
    if (phase === 'analyzing' && loadingRef.current) {
      loadingRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (phase === 'result' && verdictRef.current) {
      verdictRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [phase]);

  const handleSampleSelect = useCallback((content, scenarioType = 'default') => {
    setTextValue(content);
    setActiveTab('text');
    setActiveScenarioType(scenarioType);
    setTimeout(() => handleAnalyze(), 100);
  }, []);

  const handleImageChange = useCallback((file) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
  }, []);

  const handleImageRemove = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const handleAudioChange = useCallback((file) => {
    setAudioFile(file);
  }, []);

  const handleAudioRemove = useCallback(() => {
    setAudioFile(null);
    if (audioInputRef.current) audioInputRef.current.value = '';
  }, []);

  // Determine scenario type based on active tab when analyzing custom input
  const getScenarioTypeForTab = (tab) => {
    if (tab === 'image') return 'warrant';
    if (tab === 'audio') return 'call';
    return 'default';
  };

  const handleAnalyze = useCallback(async () => {
    let userPrompt = '';
    let inlineData = null;
    const scenarioType = activeScenarioType !== 'default' ? activeScenarioType : getScenarioTypeForTab(activeTab);

    if (activeTab === 'text') {
      userPrompt = textValue.trim();
      if (!userPrompt) return;
    } else if (activeTab === 'image' && imageFile) {
      userPrompt = 'Analyze this screenshot for fake warrant/notice/authority coercion. Look for: fake emblems (CBI, Supreme Court, RBI, Police), forged seals, legal formatting anomalies, personal account details (Aadhar, PAN, bank accounts), coercive language (threats, urgency, isolation demands), payment demands to "verification/escrow/safe accounts", QR codes, and any signs of digital arrest scam patterns.';
      inlineData = await fileToBase64(imageFile);
    } else if (activeTab === 'audio' && audioFile) {
      userPrompt = 'Analyze this audio clip for vocal coercion patterns. Listen for: scripted threats, manufactured urgency in tone, isolation demands ("don\'t tell family", "stay on call"), fake authority claims (CBI, Police, RBI, TRAI, Court), payment instructions to specific accounts, countdown timers, and psychological pressure tactics typical of Indian digital arrest scams.';
      inlineData = await fileToBase64(audioFile);
    } else {
      return;
    }

    setPhase('analyzing');
    setError(null);
    setLastAnalyzedInput({ activeTab, textValue: userPrompt, imageFile, audioFile, scenarioType });

    try {
      const analysis = await analyzeContent(userPrompt, inlineData);
      setResult(analysis);
      setPhase('result');
      setActiveScenarioType(scenarioType);
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err.message || 'Failed to analyze. Please check your API key and try again.');
      setPhase('error');
    }
  }, [activeTab, textValue, imageFile, audioFile, activeScenarioType]);

  const handleNewAnalysis = useCallback(() => {
    setPhase('idle');
    setResult(null);
    setError(null);
    setTextValue(INITIAL_TEXT);
    setImageFile(null);
    setImagePreview(null);
    setAudioFile(null);
    setActiveTab('text');
    setActiveScenarioType('default');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (audioInputRef.current) audioInputRef.current.value = '';
    // Scroll back to top
    if (mainRef.current) {
      mainRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleRetry = useCallback(() => {
    if (lastAnalyzedInput) {
      const { activeTab: tab, textValue: prompt, imageFile: img, audioFile: aud, scenarioType } = lastAnalyzedInput;
      setActiveTab(tab);
      setActiveScenarioType(scenarioType || 'default');
      if (tab === 'text') setTextValue(prompt);
      else if (tab === 'image' && img) { setImageFile(img); handleImageChange(img); }
      else if (tab === 'audio' && aud) setAudioFile(aud);
      handleAnalyze();
    }
  }, [lastAnalyzedInput, handleAnalyze, handleImageChange]);

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <TopBar />

      <main id="main-content" ref={mainRef} className="max-w-6xl mx-auto px-6 pt-16 pb-10 space-y-6" role="main">
        <SampleButtons onSelect={handleSampleSelect} activeType={activeScenarioType} />

        {phase === 'idle' && (
          <InputTabs
            textValue={textValue}
            onTextChange={setTextValue}
            imageFile={imageFile}
            imagePreview={imagePreview}
            onImageChange={handleImageChange}
            onImageRemove={handleImageRemove}
            audioFile={audioFile}
            onAudioChange={handleAudioChange}
            onAudioRemove={handleAudioRemove}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isAnalyzing={false}
            onAnalyze={handleAnalyze}
          />
        )}

        {phase === 'analyzing' && (
          <div ref={loadingRef}>
            <LoadingState scenarioType={activeScenarioType} />
          </div>
        )}

        {phase === 'error' && <ErrorState message={error} onRetry={handleRetry} />}

        {phase === 'result' && result && (
          <div ref={verdictRef}>
            <VerdictPanel result={result} onNewAnalysis={handleNewAnalysis} scenarioType={activeScenarioType} />
          </div>
        )}
      </main>

      <footer className="border-t border-white/[0.04] py-6 px-6">
        <div className="max-w-6xl mx-auto text-center text-zinc-600 text-sm space-y-1">
          <p>ArrestShield · Built for PromptWars Hackathon</p>
          <p>Not legal advice. For emergencies, call <a href="tel:1930" className="text-red-400 hover:text-red-300 underline">1930</a> (India Cyber Helpline) or local police.</p>
        </div>
      </footer>
    </div>
  );
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      resolve({ mimeType: file.type, data: base64 });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default App;