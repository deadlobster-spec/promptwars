import { useState, useRef, useCallback } from 'react';
import { FileText, Image, Mic, Upload, X, Check } from 'lucide-react';

const TABS = [
  { id: 'text', label: 'What Are They Saying?', icon: FileText, description: 'Paste the WhatsApp message, SMS, or type what the caller is threatening you with...' },
  { id: 'image', label: 'Fake Warrant / Notice Screenshot', icon: Image, description: 'Upload a screenshot of a warrant, notice, or WhatsApp forward. We\'ll analyze emblems, formatting, legal jargon, and account details.' },
  { id: 'audio', label: 'Call Audio / Voice Note', icon: Mic, description: 'Upload a call recording or voice note (.mp3, .wav, .m4a, .ogg). We\'ll analyze vocal coercion and script patterns.' }
];

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 'audio/x-m4a'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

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

function TabButton({ tab, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 rounded-t-xl transition-all duration-200 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${
        isActive
          ? 'bg-zinc-900 border-b-2 border-transparent text-white'
          : 'bg-zinc-800/50 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
      }`}
      role="tab"
      aria-selected={isActive}
      aria-controls={`panel-${tab.id}`}
      id={`tab-${tab.id}`}
    >
      <tab.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      {tab.label}
    </button>
  );
}

function TextInputTab({ value, onChange, placeholder }) {
  return (
    <div role="tabpanel" id="panel-text" aria-labelledby="tab-text" className="p-6 space-y-4">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={8}
        className="w-full min-h-[160px] bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-4 text-base text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent resize-y font-mono text-lg leading-relaxed"
        aria-label="Paste or type the suspicious message or call script here"
        spellCheck={false}
      />
      <p className="text-zinc-500 text-sm text-right">{value.length} characters</p>
    </div>
  );
}

function ImageInputTab({ file, preview, onFileChange, onRemove, isAnalyzing }) {
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && IMAGE_TYPES.includes(droppedFile.type) && droppedFile.size <= MAX_FILE_SIZE) {
      onFileChange(droppedFile);
    }
  }, [onFileChange]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && IMAGE_TYPES.includes(selectedFile.type) && selectedFile.size <= MAX_FILE_SIZE) {
      onFileChange(selectedFile);
    }
  };

  if (file && preview) {
    return (
      <div role="tabpanel" id="panel-image" aria-labelledby="tab-image" className="p-6 space-y-4">
        <div className="relative bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
          <img src={preview} alt="Uploaded warrant/notice screenshot" className="w-full h-auto max-h-[400px] object-contain p-4" />
          <div className="absolute top-3 right-3">
            <button
              onClick={onRemove}
              className="p-2 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
              aria-label="Remove image"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <p className="text-zinc-500 text-sm text-center">
          {file.name} · {(file.size / 1024).toFixed(1)} KB
        </p>
        <p className="text-zinc-600 text-xs text-center">
          Analyzing emblems, seals, legal formatting, account numbers, and coercive language...
        </p>
      </div>
    );
  }

  return (
    <div role="tabpanel" id="panel-image" aria-labelledby="tab-image" className="p-6">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          isAnalyzing ? 'border-zinc-700 bg-zinc-900/50' : 'border-zinc-700 hover:border-cyan-500/50 hover:bg-zinc-900/50'
        }`}
        role="button"
        tabIndex={0}
        aria-label="Drop zone for warrant or notice screenshot"
      >
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-label="Choose image file"
          disabled={isAnalyzing}
        />
        <div className="flex flex-col items-center gap-4">
          <div className="p-3 bg-zinc-800/50 border border-zinc-700 rounded-xl">
            <Upload className="w-8 h-8 text-zinc-500" aria-hidden="true" />
          </div>
          <div>
            <p className="text-white text-lg font-medium">Drag &amp; drop screenshot here</p>
            <p className="text-zinc-500 text-sm">or click to browse (PNG, JPG, WebP · Max 10MB)</p>
          </div>
          <p className="text-zinc-600 text-xs max-w-xs">
            We analyze emblems, seals, legal formatting, account numbers, QR codes, and coercive language.
          </p>
        </div>
      </div>
    </div>
  );
}

function AudioInputTab({ file, onFileChange, onRemove, isAnalyzing }) {
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && AUDIO_TYPES.some(t => droppedFile.type.startsWith(t.replace('audio/', ''))) && droppedFile.size <= MAX_FILE_SIZE) {
      onFileChange(droppedFile);
    }
  }, [onFileChange]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && AUDIO_TYPES.some(t => selectedFile.type.startsWith(t.replace('audio/', ''))) && selectedFile.size <= MAX_FILE_SIZE) {
      onFileChange(selectedFile);
    }
  };

  if (file) {
    return (
      <div role="tabpanel" id="panel-audio" aria-labelledby="tab-audio" className="p-6 space-y-4">
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
            <Mic className="w-6 h-6 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-medium truncate">{file.name}</p>
            <p className="text-zinc-500 text-sm">{(file.size / 1024).toFixed(1)} KB · {file.type}</p>
          </div>
          <button
            onClick={onRemove}
            className="p-2 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors shrink-0"
            aria-label="Remove audio"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <p className="text-zinc-600 text-sm text-center">
          Analyzing vocal coercion, urgency in tone, scripted threats, isolation demands, and payment instructions...
        </p>
      </div>
    );
  }

  return (
    <div role="tabpanel" id="panel-audio" aria-labelledby="tab-audio" className="p-6">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          isAnalyzing ? 'border-zinc-700 bg-zinc-900/50' : 'border-zinc-700 hover:border-cyan-500/50 hover:bg-zinc-900/50'
        }`}
        role="button"
        tabIndex={0}
        aria-label="Drop zone for call audio or voice note"
      >
        <input
          type="file"
          accept="audio/mpeg,audio/wav,audio/mp4,audio/ogg,audio/x-m4a"
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-label="Choose audio file"
          disabled={isAnalyzing}
        />
        <div className="flex flex-col items-center gap-4">
          <div className="p-3 bg-zinc-800/50 border border-zinc-700 rounded-xl">
            <Mic className="w-8 h-8 text-zinc-500" aria-hidden="true" />
          </div>
          <div>
            <p className="text-white text-lg font-medium">Drag &amp; drop audio here</p>
            <p className="text-zinc-500 text-sm">or click to browse (MP3, WAV, M4A, OGG · Max 10MB)</p>
          </div>
          <p className="text-zinc-600 text-xs max-w-xs">
            We analyze vocal coercion, urgency in tone, scripted threats, isolation demands, and payment instructions.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function InputTabs({ textValue, onTextChange, imageFile, imagePreview, onImageChange, onImageRemove, audioFile, onAudioChange, onAudioRemove, activeTab, setActiveTab, isAnalyzing, onAnalyze }) {
  return (
    <section className="max-w-5xl mx-auto px-4 pb-6" aria-label="Evidence input">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        <div className="border-b border-zinc-800 overflow-x-auto">
          <nav className="flex min-w-max" role="tablist" aria-label="Input type">
            {TABS.map((tab) => (
              <TabButton
                key={tab.id}
                tab={tab}
                isActive={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              />
            ))}
          </nav>
        </div>

        <div className="p-2">
          {activeTab === 'text' && (
            <TextInputTab
              value={textValue}
              onChange={onTextChange}
              placeholder={TABS[0].description}
            />
          )}
          {activeTab === 'image' && (
            <ImageInputTab
              file={imageFile}
              preview={imagePreview}
              onFileChange={onImageChange}
              onRemove={onImageRemove}
              isAnalyzing={isAnalyzing}
            />
          )}
          {activeTab === 'audio' && (
            <AudioInputTab
              file={audioFile}
              onFileChange={onAudioChange}
              onRemove={onAudioRemove}
              isAnalyzing={isAnalyzing}
            />
          )}
        </div>

        <div className="border-t border-zinc-800 px-6 py-4">
          <button
            onClick={onAnalyze}
            disabled={isAnalyzing || (activeTab === 'text' && !textValue.trim()) || (activeTab === 'image' && !imageFile) || (activeTab === 'audio' && !audioFile)}
            className="w-full py-4 bg-cyan-500 hover:bg-cyan-600 disabled:bg-zinc-700 disabled:text-zinc-500 disabled:cursor-not-allowed text-zinc-950 font-semibold text-lg rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-zinc-900 flex items-center justify-center gap-3"
            aria-label={isAnalyzing ? 'Analyzing...' : 'Check if this is a scam'}
          >
            {isAnalyzing ? (
              <>
                <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analyzing coercion patterns &amp; legal red flags...
              </>
            ) : (
              <>
                <Check className="w-5 h-5" aria-hidden="true" />
                Check If This Is a Scam
              </>
            )}
          </button>
          <p className="text-center text-zinc-500 text-xs mt-2">
            Runs entirely in your browser · No data stored · Powered by Gemini 2.5 Flash
          </p>
        </div>
      </div>
    </section>
  );
}