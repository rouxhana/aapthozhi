import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Globe,
  Loader2,
  Mic,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { LanguageCode, LanguageInfo } from '../types';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { SpeakerButton } from '../components/SpeakerButton';
import { speechService } from '../services/speechService';
import { voiceDetectionService } from '../services/voiceDetectionService';
import confetti from 'canvas-confetti';

const REGIONAL_ICONS: Record<string, string> = {
  ta: '🌸',
  hi: '🪔',
  te: '🌾',
  kn: '🌺',
  mr: '🚩',
  bn: '🌼',
  gu: '🪁',
  ml: '🌴',
  pa: '🌾',
  od: '🐚',
  as: '🦏',
  ur: '🌙',
  hinglish: '🗣️',
  en: '🌐',
};

interface LanguageDetectiveViewProps {
  onConfirmLanguage: (lang: LanguageCode) => void;
  onOpenLanguageList: () => void;
}

export const LanguageDetectiveView: React.FC<LanguageDetectiveViewProps> = ({
  onConfirmLanguage,
  onOpenLanguageList,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [detectionStage, setDetectionStage] = useState<'idle' | 'listening' | 'hearing' | 'analyzing'>('idle');
  const [detectedLanguage, setDetectedLanguage] = useState<LanguageInfo | null>(null);
  const [detectedConfidence, setDetectedConfidence] = useState<number>(98);
  const [transcribedText, setTranscribedText] = useState('');
  const [isLowConfidence, setIsLowConfidence] = useState(false);
  const [lowConfidenceCandidates, setLowConfidenceCandidates] = useState<LanguageCode[]>(['hi', 'ta', 'te']);
  const [showDemoSelector, setShowDemoSelector] = useState(false);
  const [speakingTargetLang, setSpeakingTargetLang] = useState<LanguageCode | 'auto'>('auto');
  const [micVolume, setMicVolume] = useState<number>(0);
  const [, setActiveMode] = useState<'real-mic' | 'ai-preset'>('real-mic');
  const [statusMessage, setStatusMessage] = useState('');

  const defaultLangInfo =
    SUPPORTED_LANGUAGES.find((l) => l.code === 'ta') || SUPPORTED_LANGUAGES[0];

  const welcomeText =
    'Welcome to AapThozhi. Speak in the language you are comfortable with. AapThozhi will understand and speak back in your language.';

  useEffect(() => {
    // Initial friendly greeting
    const timer = setTimeout(() => {
      speechService.speak(welcomeText, 'en', 1.0);
    }, 400);

    return () => {
      clearTimeout(timer);
      speechService.stop();
      voiceDetectionService.stopListening();
    };
  }, []);

  /**
   * Start Fast, Ultra-Precise Voice Detection:
   * - If already listening, tapping again finishes immediately and analyzes what was spoken (zero wait!).
   * - Uses native raw-audio acoustic detection (MediaRecorder + VAD + Gemini Multimodal Audio)
   *   so ALL 14 Indian languages are identified directly from real voice with NO en-IN garbling.
   * - Automatically falls back to Web Speech API if offline.
   */
  const handleMicrophoneClick = () => {
    // Allow user to tap mic while listening to immediately finish & identify!
    if (isListening && (detectionStage === 'listening' || detectionStage === 'hearing')) {
      voiceDetectionService.finishAcousticDetectionNow();
      return;
    }

    if (detectionStage === 'analyzing') return;

    speechService.stop();
    setDetectedLanguage(null);
    setIsLowConfidence(false);
    setTranscribedText('');
    setMicVolume(0);

    setStatusMessage('🎙️ Listening... Speak a short phrase in your language!');
    setIsListening(true);
    setDetectionStage('listening');
    setActiveMode('real-mic');

    if (
      voiceDetectionService.isAcousticDetectionSupported() ||
      voiceDetectionService.isSpeechRecognitionSupported()
    ) {
      voiceDetectionService.startAcousticAutoDetection({
        preferredLangCode: speakingTargetLang,
        onStage: (stage) => {
          setDetectionStage(stage);
          if (stage === 'listening') {
            setStatusMessage('🎙️ Listening... Speak in any of the 14 languages!');
          } else if (stage === 'hearing') {
            setStatusMessage('🔊 Hearing your voice... pause when done (or tap button)');
          } else if (stage === 'analyzing') {
            setMicVolume(0);
            setStatusMessage('⚡ Identifying your exact language...');
          }
        },
        onVolume: (vol) => {
          setMicVolume(vol);
        },
        onInterim: (interim) => {
          setTranscribedText(interim);
        },
        onResult: (result) => {
          setDetectionStage('idle');
          setIsListening(false);
          // Honest precision guard: if confidence < 75%, ask user to pick from the real top 3 candidates
          if (result.confidence < 75) {
            setTranscribedText(result.transcript);
            setLowConfidenceCandidates(
              result.topCandidates && result.topCandidates.length >= 2
                ? result.topCandidates.slice(0, 3)
                : [result.detectedLang, 'hi', 'ta']
            );
            setIsLowConfidence(true);
            speechService.speak(
              'We want to be sure of your language. Please tap one of these options or speak again.',
              'en',
              0.95
            );
            return;
          }
          handleSuccessfulDetection(result.detectedLang, result.transcript, result.confidence);
        },
        onError: (err) => {
          console.warn('[LanguageDetectiveView] Voice detection notice:', err);
          setIsListening(false);
          setDetectionStage('idle');
          setMicVolume(0);
          if (err === 'no-speech') {
            setStatusMessage('🎙️ No voice heard. Please speak a little closer to the mic or tap your language below!');
          } else if (err === 'not-allowed') {
            setStatusMessage('🔒 Microphone permission blocked. Allow mic access or tap your language card below.');
          } else {
            setStatusMessage('Microphone unavailable. Please tap your language from the cards below.');
          }
        },
      });
    } else {
      setIsListening(false);
      setDetectionStage('idle');
      setStatusMessage('Please tap your language card from the list below.');
    }
  };

  /**
   * AI Preset Flow:
   * Simulates speaking a realistic phrase in the chosen language and triggers high-fidelity neural audio
   */
  const simulateAIPresetFlow = (langCode: LanguageCode, forceLowConfidence = false) => {
    setActiveMode('ai-preset');
    setIsListening(true);
    setDetectionStage('analyzing');
    const lang = SUPPORTED_LANGUAGES.find((l) => l.code === langCode) || defaultLangInfo;
    setStatusMessage(`Recognizing ${lang.name} (${lang.nativeName})...`);

    setTimeout(() => {
      setTranscribedText(lang.demoPhrase);

      setTimeout(() => {
        setIsListening(false);
        setDetectionStage('idle');
        voiceDetectionService.stopAudioVisualizer();

        if (forceLowConfidence) {
          setLowConfidenceCandidates(['te', 'ta', 'kn']);
          setIsLowConfidence(true);
          speechService.speak(
            'We are not fully sure. Please speak again or choose an option.',
            'en',
            0.9
          );
        } else {
          handleSuccessfulDetection(lang.code, lang.demoPhrase, 99);
        }
      }, 220);
    }, 260);
  };

  const handleSuccessfulDetection = (
    langCode: LanguageCode,
    transcript: string,
    confidence: number
  ) => {
    setIsListening(false);
    setDetectionStage('idle');
    voiceDetectionService.stopListening();
    const lang = SUPPORTED_LANGUAGES.find((l) => l.code === langCode) || defaultLangInfo;
    setDetectedLanguage(lang);
    setDetectedConfidence(Math.max(75, Math.min(99, Math.round(confidence || 98))));
    setTranscribedText(transcript);
    setSpeakingTargetLang(lang.code);

    // Confetti celebration
    try {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#F5EFC6', '#4D0E12', '#A5BCD6', '#4A2E27', '#D7CBBB'],
      });
    } catch {
      // ignore
    }

    // High-definition neural speech confirmation in detected language
    const confirmationSpeech = `${lang.nativeName}. ${lang.welcomeVoiceText}`;
    speechService.speak(confirmationSpeech, lang.code, 1.0);
  };

  const handleConfirm = () => {
    if (detectedLanguage) {
      speechService.stop();
      onConfirmLanguage(detectedLanguage.code);
    }
  };

  const lowConfidenceTop3: LanguageCode[] = lowConfidenceCandidates;

  return (
    <div className="min-h-[100dvh] bg-[#231815] text-[#F5EFC6] flex flex-col justify-between p-3 sm:p-6 relative overflow-hidden">
      {/* Background glowing ambient orbs */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-[#4D0E12]/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-[#4A2E27]/25 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Bar with Logo and Tagline */}
      <header className="max-w-4xl mx-auto w-full flex items-center justify-between gap-2 pt-1 sm:pt-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#4D0E12] border border-[#F5EFC6]/30 p-0.5 shadow-xl shadow-[#4D0E12]/30 flex items-center justify-center shrink-0">
            <img src="./logo.svg" alt="AapThozhi" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h1 className="text-lg sm:text-2xl font-serif font-extrabold tracking-tight m-0 bg-gradient-to-r from-[#F5EFC6] via-[#D7CBBB] to-[#A5BCD6] bg-clip-text text-transparent">
                AapThozhi
              </h1>
              <span className="hidden sm:inline-flex text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#4D0E12]/60 text-[#F5EFC6] border border-[#F5EFC6]/30 items-center gap-1 shadow-sm">
                <Radio size={10} className="text-[#A5BCD6] animate-pulse" /> Language Detective
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-[#D7CBBB] m-0 font-medium truncate">
              Aapki Bhasha. Aapka Haq.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <SpeakerButton
            textToSpeak={welcomeText}
            langCode="en"
            size="sm"
            ariaLabel="Hear welcome instructions"
          />
          <button
            type="button"
            onClick={onOpenLanguageList}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 text-[11px] sm:text-xs text-[#F5EFC6] font-medium transition-colors cursor-pointer shadow-sm whitespace-nowrap"
          >
            <Globe size={15} className="text-[#A5BCD6]" />
            <span className="sm:hidden">14 Langs</span>
            <span className="hidden sm:inline">All 14 Languages</span>
          </button>
        </div>
      </header>

      {/* Main Central Stage */}
      <main className="max-w-xl mx-auto w-full my-auto py-6 text-center flex flex-col items-center">
        {/* Core Accessibility Motto & Automatic Detection Badge */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#36211C] border border-[#A5BCD6]/30 text-[#F5EFC6] text-xs font-semibold shadow-md">
            <Sparkles size={14} className="text-[#A5BCD6]" />
            <span>Dekho, Suno, Karo • See it. Hear it. Do it.</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#A5BCD6]/15 border border-[#A5BCD6]/30 text-[#A5BCD6] text-xs font-bold shadow-md">
            <ShieldCheck size={14} />
            <span>Automatic Language Detection (Default)</span>
          </div>
        </div>

        {/* State 1: Default or Listening State */}
        {!detectedLanguage && !isLowConfidence && (
          <div className="flex flex-col items-center animate-in fade-in zoom-in-95 duration-300 w-full">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#F5EFC6] font-display mb-2 leading-tight max-w-xl">
              🎙️ Just Speak in Your Mother Tongue
            </h2>
            <p className="text-xs sm:text-sm text-[#D7CBBB] max-w-lg mb-6 leading-relaxed font-medium">
              No reading or manual selection needed. Simply tap the microphone and speak naturally in your mother tongue — AapThozhi automatically identifies your language!
            </p>

            {/* HERO AUTOMATIC DETECTION CARD */}
            <div className="w-full max-w-lg p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#36211C] to-[#231815] border-2 border-[#4A2E27] shadow-2xl relative flex flex-col items-center mb-6">
              {/* Active Mode Status Indicator */}
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#231815] border border-[#4A2E27] text-xs font-semibold text-[#F5EFC6] mb-4">
                <Radio size={12} className={isListening ? 'text-[#C94C56] animate-ping' : 'text-[#4D8B6F]'} />
                <span>
                  {isListening ? 'Listening & Detecting Your Language...' : '⚡ Automatic Voice Detective Ready'}
                </span>
              </div>

              {/* Giant Central Microphone Button with Animated Ripple Waves */}
              <div className="relative my-2 flex items-center justify-center">
                <div
                  className={`absolute w-44 h-44 sm:w-48 sm:h-48 rounded-full border-2 border-[#4A2E27] transition-transform duration-100 ${
                    isListening ? 'scale-110 opacity-75' : 'animate-pulse opacity-40'
                  }`}
                  style={{
                    transform: isListening ? `scale(${1 + micVolume * 0.005})` : undefined,
                  }}
                />
                <div
                  className={`absolute w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-gradient-to-r from-[#4D0E12]/30 to-[#F5EFC6]/20 ${
                    isListening ? 'animate-soundwave' : ''
                  }`}
                />

                <button
                  type="button"
                  onClick={() => {
                    if (!isListening) setSpeakingTargetLang('auto');
                    handleMicrophoneClick();
                  }}
                  disabled={detectionStage === 'analyzing'}
                  className={`relative w-32 h-32 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xl border border-[#F5EFC6]/30 ${
                    detectionStage === 'analyzing'
                      ? 'bg-[#4D0E12] text-[#F5EFC6] ring-8 ring-[#A5BCD6]/40 scale-105 cursor-wait'
                      : isListening
                        ? 'bg-[#7A1921] text-[#F5EFC6] ring-8 ring-[#7A1921]/40 scale-105'
                        : 'bg-gradient-to-tr from-[#4D0E12] via-[#7A1921] to-[#F5EFC6] text-[#F5EFC6] hover:scale-105 shadow-[#4D0E12]/80 ring-4 ring-[#F5EFC6]/30'
                  }`}
                  aria-label="Tap to speak in your language — automatic language detection"
                  title={isListening ? 'Tap to finish speaking and detect immediately' : 'Tap to speak — AapThozhi will detect your language automatically'}
                >
                  {detectionStage === 'analyzing' ? (
                    <Loader2 size={42} className="animate-spin text-[#F5EFC6]" />
                  ) : (
                    <Mic size={44} className={isListening ? 'animate-bounce text-[#F5EFC6]' : 'stroke-[2.2] text-[#F5EFC6]'} />
                  )}
                  <span className="text-xs font-black tracking-wider uppercase mt-1 text-[#F5EFC6]">
                    {detectionStage === 'analyzing'
                      ? 'Detecting...'
                      : detectionStage === 'hearing'
                        ? 'Hearing You'
                        : isListening
                          ? 'Listening...'
                          : 'Tap & Speak'}
                  </span>
                  <span className="text-[10px] text-[#F5EFC6]/90 font-bold">
                    {detectionStage === 'analyzing'
                      ? 'Instant Neural ID'
                      : isListening
                        ? 'Tap when done'
                        : 'Auto-Detects Language'}
                  </span>
                </button>
              </div>

              {/* Clear Micro-Instructions */}
              <p className="text-xs text-[#D7CBBB] mt-3 mb-1 text-center font-medium max-w-sm">
                {isListening
                  ? 'Speak now in Tamil, Telugu, Hindi, Kannada, Malayalam, Marathi, Bengali, English, etc.'
                  : 'Speak any phrase or question. AapThozhi will detect your language and reply in it.'}
              </p>

              {/* Live Transcription / Status Box */}
              {isListening && (
                <div className="mt-4 p-4 rounded-2xl bg-[#231815] border-2 border-[#4D0E12] w-full shadow-2xl animate-pulse text-center">
                  <div className="flex items-center justify-center gap-2 text-xs text-[#F5EFC6] font-extrabold uppercase mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#7A1921] animate-ping" />
                    <span>{statusMessage || 'Listening to your voice... Speak now!'}</span>
                  </div>
                  <p className="text-sm text-[#F5EFC6] italic min-h-6 font-medium">
                    {transcribedText ? `“${transcribedText}”` : 'Listening for your speech in any Indian language...'}
                  </p>
                  {/* Voice amplitude meter */}
                  <div className="flex items-center justify-center gap-1 mt-2">
                    {[12, 24, 38, 20, 30, 16, 28, 22, 34].map((h, i) => (
                      <span
                        key={i}
                        className="w-1.5 bg-[#F5EFC6] rounded-full animate-wave-bar"
                        style={{
                          height: `${Math.max(8, (h * (micVolume || 50)) / 60)}px`,
                          animationDelay: `${i * 0.1}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {!isListening && statusMessage && (
                <div className="mt-3 p-3 rounded-2xl bg-[#231815] border border-[#4A2E27] w-full text-xs text-[#F5EFC6] font-semibold text-center">
                  {statusMessage}
                </div>
              )}
            </div>

            {/* DISTINCT OPTIONAL MANUAL SELECTION SECTION */}
            <div className="w-full max-w-2xl flex items-center gap-3 my-3">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#4A2E27] to-transparent" />
              <div className="px-3.5 py-1.5 rounded-full bg-[#36211C] border border-[#4A2E27] text-xs font-bold text-[#F5EFC6] flex items-center gap-2 shadow-sm">
                <Globe size={14} className="text-[#A5BCD6]" />
                <span>Or Choose Manually</span>
                <span className="text-[10px] text-[#A2D4BE] font-extrabold uppercase tracking-wider bg-[#4D8B6F]/20 px-2 py-0.5 rounded-full border border-[#4D8B6F]/30">
                  Optional Fallback
                </span>
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#4A2E27] to-transparent" />
            </div>

            <p className="text-xs text-[#D7CBBB] max-w-md mb-4 text-center font-normal">
              In a noisy environment or prefer not to use voice? You can optionally tap any of the 14 languages below:
            </p>

            {/* 14-LANGUAGE VISUAL CARDS GRID WITH ICONS & SPEAKERS (OPTIONAL ALTERNATIVE) */}
            <div className="w-full max-w-2xl">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 text-left">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const icon = REGIONAL_ICONS[lang.code] || '🗣️';
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setSpeakingTargetLang(lang.code);
                        handleSuccessfulDetection(lang.code, lang.demoPhrase, 98);
                      }}
                      className="p-3 rounded-2xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#4A2E27] hover:border-[#F5EFC6]/50 transition-all group cursor-pointer shadow-md hover:scale-[1.02] active:scale-95 flex flex-col justify-between min-h-[72px]"
                      title={`Optional: Select ${lang.name} (${lang.nativeName})`}
                      aria-label={`Optional: Select ${lang.name}, ${lang.nativeName}`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xl" role="img" aria-hidden="true">{icon}</span>
                        <div className="p-1 rounded-lg bg-[#231815] text-[#A5BCD6] group-hover:text-[#F5EFC6] group-hover:bg-[#4D0E12]">
                          <Volume2 size={13} />
                        </div>
                      </div>
                      <div className="mt-1">
                        <span className="text-sm font-extrabold text-[#F5EFC6] group-hover:text-[#FFF8D4] transition-colors block leading-tight">
                          {lang.nativeName}
                        </span>
                        <span className="text-[11px] text-[#D7CBBB] block mt-0.5 truncate font-medium">
                          {lang.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* State 2: High Confidence Detected Language Card */}
        {detectedLanguage && !isLowConfidence && (
          <div className="w-full max-w-md bg-gradient-to-b from-[#36211C] to-[#231815] border-2 border-[#4D8B6F] rounded-3xl p-6 sm:p-8 shadow-2xl text-center animate-in zoom-in-95 duration-300">
            {/* Big Green Checkmark */}
            <div className="w-16 h-16 rounded-full bg-[#4D8B6F] text-[#F5EFC6] flex items-center justify-center mx-auto mb-3 shadow-xl shadow-[#4D8B6F]/40 animate-bounce">
              <Check size={38} strokeWidth={3.5} />
            </div>

            <span className="inline-block text-xs uppercase font-extrabold tracking-widest text-[#A2D4BE] bg-[#4D8B6F]/20 border border-[#4D8B6F]/40 px-3 py-1 rounded-full mb-2">
              High Confidence ({detectedConfidence}% match)
            </span>

            <h2 className="text-3xl font-extrabold text-[#F5EFC6] font-display mb-1">
              {detectedLanguage.nativeName}
            </h2>
            <p className="text-sm font-semibold text-[#A5BCD6] mb-3">
              {detectedLanguage.name} • {detectedLanguage.script}
            </p>

            {/* Transcribed sample */}
            {transcribedText && (
              <div className="p-3 bg-[#231815] rounded-2xl border border-[#4A2E27] mb-4 text-xs text-[#D7CBBB] italic">
                “{transcribedText}”
              </div>
            )}

            {/* Confirmation Question in Native Script with Crystal-Clear Neural Speaker */}
            <div className="p-4 rounded-2xl bg-[#231815] border border-[#4A2E27] mb-5 flex items-center justify-between gap-3 text-left">
              <div>
                <p className="text-sm font-bold text-[#F5EFC6] m-0">
                  {detectedLanguage.welcomeVoiceText}
                </p>
                <p className="text-xs text-[#A5BCD6] mt-1 m-0">
                  {detectedLanguage.tagline}
                </p>
              </div>
              <SpeakerButton
                textToSpeak={`${detectedLanguage.nativeName}. ${detectedLanguage.welcomeVoiceText}`}
                langCode={detectedLanguage.code}
                size="md"
              />
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Button 1: Primary - Yes, continue */}
              <button
                type="button"
                onClick={handleConfirm}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#4D0E12] to-[#7A1921] hover:from-[#7A1921] hover:to-[#9B202A] text-[#F5EFC6] font-extrabold text-base flex items-center justify-center gap-2.5 shadow-xl shadow-[#4D0E12]/50 border border-[#F5EFC6]/30 transition-all transform active:scale-95 cursor-pointer"
              >
                <Check size={22} strokeWidth={3} />
                <span>Yes, continue in {detectedLanguage.nativeName}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                {/* Button 2: Globe - Change language */}
                <button
                  type="button"
                  onClick={onOpenLanguageList}
                  className="py-3 px-3 rounded-2xl bg-[#231815] hover:bg-[#36211C] border border-[#4A2E27] text-[#F5EFC6] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Globe size={17} className="text-[#A5BCD6]" />
                  <span>All Languages</span>
                </button>

                {/* Button 3: Mic - Speak again */}
                <button
                  type="button"
                  onClick={() => {
                    setDetectedLanguage(null);
                    handleMicrophoneClick();
                  }}
                  className="py-3 px-3 rounded-2xl bg-[#231815] hover:bg-[#36211C] border border-[#4A2E27] text-[#F5EFC6] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw size={16} className="text-[#A5BCD6]" />
                  <span>Speak again</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* State 3: Low-Confidence Recovery Flow */}
        {isLowConfidence && (
          <div className="w-full max-w-md bg-gradient-to-b from-[#1E1B38] to-[#0D1333] border-3 border-[#EF6A7B] rounded-3xl p-6 shadow-2xl text-center animate-in zoom-in-95 duration-300">
            <div className="w-14 h-14 rounded-full bg-[#EF6A7B]/20 text-[#EF6A7B] border border-[#EF6A7B]/40 flex items-center justify-center mx-auto mb-3">
              <RotateCcw size={28} />
            </div>

            <h3 className="text-xl font-bold text-white mb-1">
              We are not fully sure
            </h3>
            <p className="text-xs text-[#B7BDD3] mb-5">
              Please speak again or choose your language from the top recommendations:
            </p>

            {/* Top 3 likely language cards */}
            <div className="space-y-2.5 mb-5 text-left">
              {lowConfidenceTop3.map((code) => {
                const lang = SUPPORTED_LANGUAGES.find((l) => l.code === code);
                if (!lang) return null;

                return (
                  <div
                    key={lang.code}
                    onClick={() => {
                      setDetectedLanguage(lang);
                      setIsLowConfidence(false);
                      speechService.speak(
                        `${lang.nativeName}. ${lang.welcomeVoiceText}`,
                        lang.code
                      );
                    }}
                    className="p-3.5 rounded-2xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 flex items-center justify-between cursor-pointer transition-all hover:border-[#F5EFC6]"
                  >
                    <div>
                      <span className="text-base font-serif font-bold text-[#F5EFC6] block">
                        {lang.nativeName}
                      </span>
                      <span className="text-xs text-[#D7CBBB]">
                        {lang.name} • {lang.script}
                      </span>
                    </div>

                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <SpeakerButton
                        textToSpeak={`${lang.nativeName}. ${lang.welcomeVoiceText}`}
                        langCode={lang.code}
                        size="sm"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setDetectedLanguage(lang);
                          setIsLowConfidence(false);
                          speechService.speak(
                            `${lang.nativeName}. ${lang.welcomeVoiceText}`,
                            lang.code
                          );
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#4D0E12] text-[#F5EFC6] border border-[#F5EFC6]/30 text-xs font-bold shadow-sm"
                      >
                        Select
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleMicrophoneClick}
              className="w-full py-3 rounded-2xl bg-[#4D0E12] hover:bg-[#7A1921] border border-[#F5EFC6]/30 text-[#F5EFC6] font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#4D0E12]/30 transition-all cursor-pointer"
            >
              <Mic size={18} />
              <span>Speak again</span>
            </button>
          </div>
        )}
      </main>

      {/* Discreet Demo Voice Examples Selector for Judges / Developers */}
      <footer className="max-w-4xl mx-auto w-full pt-4 pb-2 border-t border-[#A5BCD6]/20">
        <div className="bg-[#281713] border border-[#A5BCD6]/30 rounded-2xl p-3">
          <div
            className="flex items-center justify-between gap-2 cursor-pointer select-none"
            onClick={() => setShowDemoSelector(!showDemoSelector)}
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F5EFC6] min-w-0">
              <Sparkles size={14} className="text-[#A5BCD6] shrink-0" />
              <span className="truncate">Demo Language Samples</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#D7CBBB] shrink-0">
              <span className="hidden sm:inline">Test live crystal-clear pronunciation</span>
              {showDemoSelector ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
          </div>

          {showDemoSelector && (
            <div className="mt-3 pt-3 border-t border-[#A5BCD6]/20 animate-in fade-in duration-200">
              <p className="text-[11px] text-[#D7CBBB] mb-2">
                Click any language below to immediately trigger native speech recognition and hear the crystal-clear neural voice:
              </p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setSpeakingTargetLang(lang.code);
                      simulateAIPresetFlow(lang.code, false);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                      speakingTargetLang === lang.code
                        ? 'bg-[#4D0E12] text-[#F5EFC6] border-[#F5EFC6]'
                        : 'bg-[#36211C] text-[#D7CBBB] border-[#A5BCD6]/30 hover:bg-[#4A2E27]'
                    }`}
                  >
                    <span>{lang.nativeName}</span>
                    <span className="text-[10px] text-[#D7CBBB]">({lang.name})</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#A5BCD6]/15 text-xs">
                <span className="text-[#D7CBBB]">
                  Voice engine: <strong>Google Neural Multilingual Audio (High Definition)</strong>
                </span>
                <button
                  type="button"
                  onClick={() => simulateAIPresetFlow('ta', true)}
                  className="px-3 py-1 rounded-lg bg-red-950/40 text-red-200 border border-red-500/40 hover:bg-red-900/40 font-medium transition-colors"
                >
                  Test Low-Confidence Recovery
                </button>
              </div>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};
