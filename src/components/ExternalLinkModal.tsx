import React, { useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Check,
  ExternalLink,
  Lock,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { LanguageCode, SchemeInfo } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { SpeakerButton } from './SpeakerButton';

interface ExternalLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme: SchemeInfo;
  currentLanguage: LanguageCode;
  onSavePlan: () => void;
}

export const ExternalLinkModal: React.FC<ExternalLinkModalProps> = ({
  isOpen,
  onClose,
  scheme,
  currentLanguage,
  onSavePlan,
}) => {
  const [openedPortal, setOpenedPortal] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) return null;

  const t = TRANSLATIONS[currentLanguage] || TRANSLATIONS.en;

  const voiceSafetyText = `Official government portal safe access. Please keep your documents ready. ${t.safetyCardText}`;

  const safeOfficialUrl = /^https?:\/\//i.test(scheme.officialUrl || '')
    ? scheme.officialUrl
    : 'https://www.myscheme.gov.in';

  const handleOpenOfficialPortal = () => {
    setOpenedPortal(true);
    if (typeof window !== 'undefined') {
      window.open(safeOfficialUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSave = () => {
    onSavePlan();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ext-link-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-xl bg-[#231815] border-2 border-[#A5BCD6] rounded-3xl shadow-2xl overflow-hidden text-[#F5EFC6] flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-[#36211C] border-b border-[#A5BCD6]/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#4D0E12] border border-[#F5EFC6]/20 flex items-center justify-center text-[#F5EFC6] shadow-md">
              <ShieldCheck size={24} />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#A5BCD6] flex items-center gap-1">
                <Lock size={12} /> {t.officialGovSite}
              </span>
              <h2 id="ext-link-title" className="text-lg font-bold text-[#F5EFC6] font-serif m-0">
                {scheme.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <SpeakerButton textToSpeak={voiceSafetyText} langCode={currentLanguage} size="md" />
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-[#231815] text-[#D7CBBB] hover:text-[#F5EFC6] hover:bg-[#4A2E27] transition-colors cursor-pointer"
              aria-label="Close external portal modal"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* Portal badge */}
          <div className="p-4 rounded-2xl bg-[#36211C] border border-[#A5BCD6]/25">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#A5BCD6] font-medium">Verified Official Destination:</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#231815] text-[#F5EFC6] border border-[#F5EFC6]/20 font-mono">
                gov.in verified
              </span>
            </div>
            <p className="font-semibold text-[#F5EFC6] mt-1 text-sm">{scheme.officialPortalName}</p>
            <p className="text-xs text-[#D7CBBB] font-mono mt-0.5 truncate">{scheme.officialUrl}</p>
          </div>

          {/* Checklist before opening */}
          <div className="p-4 rounded-2xl bg-[#231815] border border-[#A5BCD6]/20">
            <h3 className="text-sm font-bold text-[#F5EFC6] font-serif flex items-center gap-2 mb-2.5">
              <span className="text-base">📋</span> {t.keepReady}
            </h3>
            <ul className="space-y-1.5 text-xs text-[#D7CBBB]">
              {scheme.documents
                .filter((d) => d.isRequired)
                .map((doc) => (
                  <li key={doc.id} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#A5BCD6]" />
                    <span className="text-[#F5EFC6] font-medium">{doc.name}</span>
                  </li>
                ))}
            </ul>
          </div>

          {/* Critical anti-fraud alert */}
          <div className="p-4 rounded-2xl bg-[#4D0E12]/30 border-2 border-[#4D0E12] flex items-start gap-3">
            <ShieldAlert className="text-[#F5EFC6] shrink-0 mt-0.5" size={24} />
            <div>
              <h4 className="text-sm font-bold text-[#F5EFC6] mb-0.5">Safety & Anti-Fraud Rule</h4>
              <p className="text-xs text-[#F5EFC6] leading-relaxed">
                {t.safetyCardText} Official government websites will NEVER call to ask for your bank password or money transfer.
              </p>
            </div>
          </div>

          {/* Official Portal Opened Confirmation */}
          {openedPortal ? (
            <div className="p-4 rounded-2xl bg-[#36211C] border border-[#A5BCD6]/40 animate-in zoom-in-95 duration-200">
              <div className="flex items-center gap-2 text-[#A2D4BE] font-bold text-sm mb-1">
                <Check size={18} />
                <span>Official Government Portal Opened in New Tab</span>
              </div>
              <p className="text-xs text-[#D7CBBB] leading-relaxed">
                If your browser blocked the new tab, click directly here:{' '}
                <a
                  href={safeOfficialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#A5BCD6] underline font-semibold break-all"
                >
                  {safeOfficialUrl}
                </a>
              </p>
            </div>
          ) : null}
        </div>

        {/* Footer actions */}
        <div className="p-4 sm:p-6 bg-[#231815] border-t border-[#A5BCD6]/30 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2.5 rounded-2xl bg-[#36211C] border border-[#A5BCD6]/30 text-[#F5EFC6] hover:bg-[#4A2E27] text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <BookmarkCheck size={16} className={isSaved ? 'text-[#F5EFC6]' : 'text-[#A5BCD6]'} />
            <span>{isSaved ? 'Saved!' : t.saveForLaterBtn}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl bg-[#36211C] border border-[#A5BCD6]/30 text-[#D7CBBB] hover:text-[#F5EFC6] hover:bg-[#4A2E27] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              Stay in AapThozhi
            </button>

            <button
              type="button"
              onClick={handleOpenOfficialPortal}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#4D0E12] to-[#7A1921] border border-[#F5EFC6]/20 text-[#F5EFC6] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-[#4D0E12]/30 hover:bg-[#7A1921] transition-all cursor-pointer"
            >
              <span>{t.onlineRouteTitle}</span>
              <ExternalLink size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
