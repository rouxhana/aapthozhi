import React from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { LanguageCode } from '../types';
import { SpeakerButton } from './SpeakerButton';
import { TRANSLATIONS } from '../data/translations';

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
}

export const LanguageModal: React.FC<LanguageModalProps> = ({
  isOpen,
  onClose,
  selectedLanguage,
  onSelectLanguage,
}) => {
  if (!isOpen) return null;

  const t = TRANSLATIONS[selectedLanguage] || TRANSLATIONS.en;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#231815] border-2 border-[#A5BCD6] rounded-3xl shadow-2xl overflow-hidden text-[#F5EFC6]">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#A5BCD6]/25 flex items-center justify-between bg-[#36211C]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#4D0E12] border border-[#F5EFC6]/20 flex items-center justify-center text-[#F5EFC6] shadow-md">
              <Sparkles size={22} />
            </div>
            <div>
              <h2 id="lang-modal-title" className="text-lg sm:text-xl font-bold text-[#F5EFC6] font-serif m-0">
                {t.changeLangBtn}
              </h2>
              <p className="text-xs text-[#D7CBBB] m-0 mt-0.5">
                {t.speakComfortable}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <SpeakerButton
              textToSpeak={`${t.changeLangBtn}. ${t.speakComfortable}`}
              langCode={selectedLanguage}
              size="md"
            />
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-[#231815] text-[#D7CBBB] hover:text-[#F5EFC6] hover:bg-[#4A2E27] transition-colors cursor-pointer"
              aria-label="Close language selector"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Language Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-2.5 max-h-[65vh]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isSelected = selectedLanguage === lang.code;

              return (
                <div
                  key={lang.code}
                  className={`group flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#4D0E12] to-[#36211C] border-[#F5EFC6] shadow-lg shadow-[#4D0E12]/30 ring-2 ring-[#F5EFC6]/40'
                      : 'bg-[#36211C] border-[#A5BCD6]/25 hover:border-[#A5BCD6] hover:bg-[#4A2E27]'
                  }`}
                  onClick={() => {
                    onSelectLanguage(lang.code);
                    onClose();
                  }}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base sm:text-lg font-bold text-[#F5EFC6] tracking-wide">
                        {lang.nativeName}
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-[#F5EFC6] text-[#231815] flex items-center justify-center font-bold">
                          <Check size={14} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#D7CBBB] font-medium mt-0.5">
                      {lang.name} • <span className="text-[#A5BCD6]">{lang.script}</span>
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <SpeakerButton
                      textToSpeak={lang.welcomeVoiceText}
                      langCode={lang.code}
                      size="sm"
                      ariaLabel={`Hear ${lang.name}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3 sm:p-4 bg-[#231815] border-t border-[#A5BCD6]/20 text-center">
          <p className="text-xs text-[#D7CBBB]">
            Dekho. Suno. Karo. — Every screen adapts immediately to your chosen language.
          </p>
        </div>
      </div>
    </div>
  );
};
