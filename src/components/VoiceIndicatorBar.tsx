import React, { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { speechService } from '../services/speechService';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { LanguageCode } from '../types';

export const VoiceIndicatorBar: React.FC = () => {
  const [speechState, setSpeechState] = useState({
    isSpeaking: false,
    currentText: '',
    speechRate: 1.0,
    langCode: 'ta' as LanguageCode,
    engine: 'neural-tts' as 'neural-tts' | 'browser-speech',
  });

  useEffect(() => {
    const unsubscribe = speechService.subscribe((state) => {
      setSpeechState(state);
    });
    return unsubscribe;
  }, []);

  if (!speechState.isSpeaking) return null;

  const currentLangInfo = SUPPORTED_LANGUAGES.find((l) => l.code === speechState.langCode);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-xl bg-gradient-to-r from-[#231815] via-[#36211C] to-[#231815] border-2 border-[#4A2E27] rounded-2xl shadow-2xl p-2.5 sm:p-3.5 backdrop-blur-md text-[#F5EFC6] animate-in fade-in slide-in-from-bottom duration-200"
    >
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#4D0E12] flex items-center justify-center text-[#F5EFC6] shrink-0 shadow-lg shadow-[#4D0E12]/50 border border-[#F5EFC6]/25 animate-pulse">
            <Volume2 size={18} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#F5EFC6]">
                Dekho. Suno. Karo.
              </span>
              <span className="text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full bg-[#4A2E27] text-[#A5BCD6] border border-[#4A2E27] font-medium truncate max-w-[140px] sm:max-w-none">
                {currentLangInfo ? `${currentLangInfo.nativeName}` : 'Audio'}
              </span>
              <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-[#4D8B6F]/20 text-[#A2D4BE] font-bold border border-[#4D8B6F]/40">
                🎙 Neural Voice
              </span>
              {speechState.speechRate < 0.9 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F5EFC6]/20 text-[#F5EFC6] border border-[#F5EFC6]/40 font-bold">
                  🐢 0.75x
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-[#D7CBBB] truncate mt-0.5 italic">
              "{speechState.currentText.slice(0, 75)}..."
            </p>
          </div>
        </div>

        {/* Animated sound wave bars */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1 px-2 py-1 bg-[#17100E] rounded-lg border border-[#4A2E27]">
            <span className="w-1 bg-[#F5EFC6] rounded-full animate-wave-bar" style={{ height: '14px' }} />
            <span className="w-1 bg-[#4D0E12] rounded-full animate-wave-bar [animation-delay:0.15s]" style={{ height: '22px' }} />
            <span className="w-1 bg-[#A5BCD6] rounded-full animate-wave-bar [animation-delay:0.3s]" style={{ height: '28px' }} />
            <span className="w-1 bg-[#F5EFC6] rounded-full animate-wave-bar [animation-delay:0.45s]" style={{ height: '18px' }} />
            <span className="w-1 bg-[#7A1921] rounded-full animate-wave-bar [animation-delay:0.6s]" style={{ height: '12px' }} />
          </div>

          <button
            type="button"
            onClick={() => speechService.stop()}
            title="Stop audio"
            className="p-2 rounded-xl bg-[#4D0E12]/50 text-[#F5EFC6] hover:bg-[#7A1921] border border-[#7A1921] transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <Square size={14} fill="currentColor" />
            <span className="hidden sm:inline">Stop</span>
          </button>
        </div>
      </div>
    </div>
  );
};
