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
  const [phase, setPhase] = useState('idle'); // 'idle' | 'analyzing' | 'result' | 'error'
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [lastAnalyzedInput, setLastAnalyzedInput] = useState(null);
  const fileInputRef = useRef(null);
  const audioInputRef = useRef(null);

  const handleSampleSelect = useCallback((content) => {
    setTextValue(content);
    setActiveTab('text');
    // Auto-trigger analysis after a brief moment for better UX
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

  const handleAnalyze = useCallback(async () => {
    let userPrompt = '';
    let inlineData = null;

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
    setLastAnalyzedInput({ activeTab, textValue: userPrompt, imageFile, audioFile });

    try {
      const analysis = await analyzeContent(userPrompt, inlineData);
      setResult(analysis);
      setPhase('result');
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err.message || 'Failed to analyze. Please check your API key and try again.');
      setPhase('error');
    }
  }, [activeTab, textValue, imageFile, audioFile]);

  const handleNewAnalysis = useCallback(() => {
    setPhase('idle');
    setResult(null);
    setError(null);
    setTextValue(INITIAL_TEXT);
    setImageFile(null);
    setImagePreview(null);
    setAudioFile(null);
    setActiveTab('text');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (audioInputRef.current) audioInputRef.current.value = '';
  }, []);

  const handleRetry = useCallback(() => {
    if (lastAnalyzedInput) {
      const { activeTab: tab, textValue: prompt, imageFile: img, audioFile: aud } = lastAnalyzedInput;
      setActiveTab(tab);
      if (tab === 'text') setTextValue(prompt);
      else if (tab === 'image' && img) { setImageFile(img); handleImageChange(img); }
      else if (tab === 'audio' && aud) setAudioFile(aud);
      handleAnalyze();
    }
  }, [lastAnalyzedInput, handleAnalyze, handleImageChange]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <TopBar />

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8 pt-20">
        <SampleButtons onSelect={handleSampleSelect} />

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

        {phase === 'analyzing' && <LoadingState />}

        {phase === 'error' && <ErrorState message={error} onRetry={handleRetry} />}

        {phase === 'result' && result && (
          <VerdictPanel result={result} onNewAnalysis={handleNewAnalysis} />
        )}
      </main>

      <footer className="border-t border-zinc-800 py-6 px-4">
        <div className="max-w-5xl mx-auto text-center text-zinc-600 text-sm space-y-1">
          <p>ArrestShield · Built for PromptWars Hackathon</p>
          <p>Not legal advice. For emergencies, call <a href="tel:1930" className="text-cyan-400 hover:underline">1930</a> (India Cyber Helpline) or local police.</p>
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