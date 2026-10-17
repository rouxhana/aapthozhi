import React, { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  HeartHandshake,
  Lock,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Volume2,
} from 'lucide-react';
import { LanguageCode } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { SpeakerButton } from '../components/SpeakerButton';
import { speechService } from '../services/speechService';

interface TrustedHelperViewProps {
  currentLanguage: LanguageCode;
  onBack: () => void;
  onOpenPrivacySettings: () => void;
}

export const TrustedHelperView: React.FC<TrustedHelperViewProps> = ({
  currentLanguage,
  onBack,
  onOpenPrivacySettings,
}) => {
  const [selectedHelper, setSelectedHelper] = useState<string | null>(null);
  const [shareStepOnly, setShareStepOnly] = useState(true);

  const t = TRANSLATIONS[currentLanguage] || TRANSLATIONS.en;

  const helperVoice = `${t.trustedHelperTitle}. ${t.trustedHelperVoice}`;

  useEffect(() => {
    speechService.speak(helperVoice, currentLanguage);
    return () => {
      speechService.stop();
    };
  }, [currentLanguage]);

  const helpers = [
    {
      id: 'asha',
      title: t.ashaWorker,
      role: 'Government Health & Nutrition Companion',
      desc: 'Connect with your local village or ward ASHA didi for maternal care, immunization, and child health.',
      icon: <HeartHandshake className="text-[#A5BCD6]" size={36} />,
      contact: 'Village Sub-Centre / Ward PHC',
    },
    {
      id: 'sakhi',
      title: t.sakhiHelper,
      role: 'Self Help Group & Livelihood Leader',
      desc: 'Trained local women leaders assisting with micro-loans, education paperwork, and scheme applications.',
      icon: <Users className="text-[#F5EFC6]" size={36} />,
      contact: 'Panchayat Grama Sangha',
    },
    {
      id: 'family',
      title: t.familyWoman,
      role: 'Educated Daughter, Sister or Neighbor',
      desc: 'Send a simplified checklist SMS or WhatsApp to a trusted woman in your family to review.',
      icon: <Heart className="text-[#A5BCD6]" size={36} />,
      contact: 'Your Direct Contacts',
    },
    {
      id: 'not-now',
      title: 'Not Now (Keep Everything Private)',
      role: 'Self-guided mode',
      desc: 'Explore and save your plans on this device only. No notifications or steps will be shared.',
      icon: <Lock className="text-[#D7CBBB]" size={36} />,
      contact: 'Private Mode Enabled',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="px-3.5 py-1.5 rounded-xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 text-xs text-[#F5EFC6] font-medium transition-colors"
        >
          ← Back
        </button>

        <div className="flex items-center gap-2">
          <SpeakerButton
            textToSpeak={helperVoice}
            langCode={currentLanguage}
            size="md"
          />
          <button
            type="button"
            onClick={onOpenPrivacySettings}
            className="px-3 py-1.5 rounded-xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 text-xs text-[#F5EFC6] font-medium flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck size={15} className="text-[#A5BCD6]" />
            <span>Privacy Controls</span>
          </button>
        </div>
      </div>

      {/* Main Title Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#36211C] to-[#231815] border-2 border-[#A5BCD6]/30 shadow-xl text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4D0E12] to-[#7A1921] border border-[#F5EFC6]/20 flex items-center justify-center text-[#F5EFC6] mx-auto mb-3 shadow-lg shadow-[#4D0E12]/40">
          <Users size={32} />
        </div>

        <span className="text-xs uppercase font-extrabold tracking-widest text-[#F5EFC6] bg-[#4D0E12] border border-[#F5EFC6]/20 px-3 py-0.5 rounded-full inline-block mb-1">
          Supportive Community
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#F5EFC6] font-serif mb-2 leading-tight">
          {t.trustedHelperTitle}
        </h2>
        <p className="text-xs sm:text-sm text-[#F5EFC6] max-w-md mx-auto leading-relaxed bg-[#231815]/80 p-3.5 rounded-2xl border border-[#A5BCD6]/20">
          🛡 {t.trustedHelperVoice}
        </p>
      </div>

      {/* 4 Large Helper Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {helpers.map((h) => {
          const isSelected = selectedHelper === h.id;

          return (
            <div
              key={h.id}
              onClick={() => {
                setSelectedHelper(h.id);
                speechService.speak(`${h.title}. ${h.desc}`, currentLanguage);
              }}
              className={`p-5 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-gradient-to-br from-[#4D0E12] to-[#36211C] border-[#F5EFC6] shadow-xl shadow-[#4D0E12]/30 ring-2 ring-[#F5EFC6]/40'
                  : 'bg-[#36211C] border-[#A5BCD6]/25 hover:border-[#A5BCD6] hover:bg-[#4A2E27]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="p-3 rounded-2xl bg-[#231815] border border-[#A5BCD6]/20 shrink-0">
                    {h.icon}
                  </div>
                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-[#F5EFC6] text-[#231815] flex items-center justify-center font-bold">
                      <Check size={16} strokeWidth={3} />
                    </span>
                  )}
                </div>

                <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5BCD6] block mb-0.5">
                  {h.role}
                </span>
                <h3 className="text-base font-bold text-[#F5EFC6] font-serif mb-1 leading-snug">
                  {h.title}
                </h3>
                <p className="text-xs text-[#D7CBBB] leading-relaxed">
                  {h.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#A5BCD6]/20 flex items-center justify-between text-xs text-[#A5BCD6]">
                <span>{h.contact}</span>
                <SpeakerButton
                  textToSpeak={`${h.title}. ${h.desc}`}
                  langCode={currentLanguage}
                  size="sm"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Sharing Control Switcher */}
      <div className="p-4 rounded-2xl bg-[#36211C] border border-[#A5BCD6]/30 flex items-center justify-between text-xs text-[#D7CBBB]">
        <div className="flex items-center gap-2">
          <Share2 size={16} className="text-[#A5BCD6]" />
          <span className="text-[#F5EFC6]">Share ONLY the single approved action step (Recommended)</span>
        </div>
        <input
          type="checkbox"
          checked={shareStepOnly}
          onChange={(e) => setShareStepOnly(e.target.checked)}
          className="accent-[#4D0E12] w-4 h-4 cursor-pointer"
        />
      </div>
    </div>
  );
};
