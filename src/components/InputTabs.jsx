import { useState, useRef, useCallback } from 'react';
import { FileText, Image, Mic, Upload, X, ArrowRight, Loader2 } from 'lucide-react';

const TABS = [
  { id: 'text', label: 'Message or Call Script', icon: FileText, description: 'Paste the WhatsApp message, SMS, or type what the caller is threatening you with...' },
  { id: 'image', label: 'Screenshot / Warrant', icon: Image, description: 'Upload a screenshot of a warrant, notice, or WhatsApp forward. We\'ll check for fake seals, fake account numbers, and scam language.' },
  { id: 'audio', label: 'Voice / Call Audio', icon: Mic, description: 'Upload a call recording or voice note (.mp3, .wav, .m4a, .ogg). We\'ll listen for threats, urgency, and payment demands.' }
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
      className={`flex items-center gap-2 px-4 py-3 transition-all duration-200 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-red-500/40 relative ${
        isActive ? 'tab-active' : 'tab-inactive'
      }`}
      role="tab"
      aria-selected={isActive}
      aria-controls={`panel-${tab.id}`}
      id={`tab-${tab.id}`}
    >
      <tab.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      {tab.label}
      {isActive && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-red-500 rounded-full" aria-hidden="true" />}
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
        rows={7}
        className="w-full min-h-[150px] bg-black/30 border border-white/[0.06] rounded-lg px-4 py-4 text-base text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-transparent resize-y leading-relaxed transition-colors font-sans"
        aria-label="Paste or type the suspicious message or call script here"
        spellCheck={false}
      />
      <p className="text-zinc-500 text-sm text-right">{value.length} / 5000 characters</p>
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
        <div className="relative bg-black/30 border border-white/[0.06] rounded-lg overflow-hidden">
          <img src={preview} alt="Uploaded warrant/notice screenshot" className="w-full h-auto max-h-[380px] object-contain p-4" />
          <div className="absolute top-3 right-3">
            <button
              onClick={onRemove}
              className="p-2 bg-red-500/15 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/25 transition-colors"
              aria-label="Remove image"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-zinc-400 truncate max-w-[200px]">{file.name}</span>
          <span className="text-zinc-500">{(file.size / 1024).toFixed(1)} KB</span>
        </div>
        <p className="text-zinc-500 text-sm text-center">
          Checking for fake seals, fake account numbers, and scam language...
        </p>
      </div>
    );
  }

  return (
    <div role="tabpanel" id="panel-image" aria-labelledby="tab-image" className="p-6">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={`relative border-2 border-dashed rounded-lg p-10 text-center transition-all duration-200 ${
          isAnalyzing ? 'border-zinc-700 bg-black/20' : 'border-white/[0.08] hover:border-red-500/40 hover:bg-red-950/10'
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
          <div className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl">
            <Upload className="w-8 h-8 text-zinc-500" aria-hidden="true" />
          </div>
          <div>
            <p className="text-white text-base font-medium">DROP SCREENSHOT HERE</p>
            <p className="text-zinc-500 text-sm">or click to browse (PNG, JPG, WebP · Max 10MB)</p>
          </div>
          <p className="text-zinc-500 text-sm max-w-xs">
            We check for fake seals, fake account numbers, and scam language.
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
        <div className="bg-black/30 border border-white/[0.06] rounded-lg p-6 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
            <Mic className="w-6 h-6 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-medium truncate text-sm">{file.name}</p>
            <p className="text-zinc-500 text-sm">{(file.size / 1024).toFixed(1)} KB · {file.type}</p>
          </div>
          <button
            onClick={onRemove}
            className="p-2 bg-red-500/15 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/25 transition-colors shrink-0"
            aria-label="Remove audio"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <p className="text-zinc-500 text-sm text-center">
          Listening for threats, urgency, and payment demands...
        </p>
      </div>
    );
  }

  return (
    <div role="tabpanel" id="panel-audio" aria-labelledby="tab-audio" className="p-6">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={`relative border-2 border-dashed rounded-lg p-10 text-center transition-all duration-200 ${
          isAnalyzing ? 'border-zinc-700 bg-black/20' : 'border-white/[0.08] hover:border-red-500/40 hover:bg-red-950/10'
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
          <div className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl">
            <Mic className="w-8 h-8 text-zinc-500" aria-hidden="true" />
          </div>
          <div>
            <p className="text-white text-base font-medium">DROP AUDIO FILE HERE</p>
            <p className="text-zinc-500 text-sm">or click to browse (MP3, WAV, M4A, OGG · Max 10MB)</p>
          </div>
          <p className="text-zinc-500 text-sm max-w-xs">
            We listen for threats, urgency, and payment demands.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function InputTabs({ textValue, onTextChange, imageFile, imagePreview, onImageChange, onImageRemove, audioFile, onAudioChange, onAudioRemove, activeTab, setActiveTab, isAnalyzing, onAnalyze }) {
  const canAnalyze = activeTab === 'text' ? textValue.trim() : activeTab === 'image' ? imageFile : audioFile;

  return (
    <section className="max-w-6xl mx-auto px-6 pb-6 animate-fade-in" aria-label="Evidence input">
      <div className="panel rounded-xl overflow-hidden">
        <div className="border-b border-white/[0.06] overflow-x-auto bg-black/20">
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

        <div className="p-5">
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

        <div className="border-t border-white/[0.06] px-6 py-4 bg-black/20">
          <button
            onClick={onAnalyze}
            disabled={isAnalyzing || !canAnalyze}
            className="cta-primary w-full py-4 rounded-lg flex items-center justify-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label={isAnalyzing ? 'Analyzing...' : 'Check if this is a scam'}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <span>Check If This Is a Scam</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </>
            )}
          </button>
          <p className="text-center text-zinc-500 text-sm mt-2">
            Private · Nothing is saved · Powered by Gemini 3.5 Flash Lite
          </p>
        </div>
      </div>
    </section>
  );
}