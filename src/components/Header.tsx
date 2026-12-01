import React from 'react';
import { ArrowLeft, Bell, Globe, PhoneCall, Shield, ShieldAlert, Sparkles, Volume2 } from 'lucide-react';
import { SpeakerButton } from './SpeakerButton';
import { TRANSLATIONS } from '../data/translations';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { LanguageCode } from '../types';

interface HeaderProps {
  currentLanguage: LanguageCode;
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenLanguageModal: () => void;
  onOpenPrivacySettings: () => void;
  onBack?: () => void;
  showBack?: boolean;
  pageTitle?: string;
  headerVoiceText?: string;
  onOpenSafety?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLanguage,
  unreadCount,
  onOpenNotifications,
  onOpenLanguageModal,
  onOpenPrivacySettings,
  onBack,
  showBack = false,
  pageTitle,
  headerVoiceText,
  onOpenSafety,
}) => {
  const t = TRANSLATIONS[currentLanguage] || TRANSLATIONS.en;
  const currentLangInfo = SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage);

  const voiceAnnouncement =
    headerVoiceText ||
    `${t.appName}. ${t.tagline}. ${pageTitle ? `Current page: ${pageTitle}` : ''}`;

  return (
    <header className="sticky top-0 z-40 bg-[#231815]/95 backdrop-blur-md border-b-2 border-[#4A2E27] px-2.5 sm:px-6 py-2 sm:py-2.5 shadow-xl">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2">
        {/* Left side: Back or Logo */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          {showBack && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl bg-[#36211C] text-[#F5EFC6] hover:bg-[#4D0E12] hover:text-white border-2 border-[#4A2E27] transition-all flex items-center gap-1.5 font-bold text-xs sm:text-sm shrink-0 shadow-md cursor-pointer"
              aria-label="Go back"
              title="Go back"
            >
              <ArrowLeft className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] stroke-[2.5]" />
              <span className="hidden sm:inline">Back</span>
            </button>
          ) : null}

          <div
            className="flex items-center gap-2 sm:gap-3 min-w-0 cursor-pointer group"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <div className="relative shrink-0">
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#4D0E12] via-[#7A1921] to-[#F5EFC6] p-1 shadow-lg shadow-[#4D0E12]/50 group-hover:scale-105 transition-transform flex items-center justify-center border border-[#F5EFC6]/25">
                <img src="./logo.svg" alt="AapThozhi Logo" className="w-full h-full object-contain" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 sm:w-4 sm:h-4 bg-[#4D8B6F] border-2 border-[#231815] rounded-full shadow-sm" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-[#F5EFC6] flex items-center gap-1.5 m-0 p-0 leading-tight truncate">
                  {t.appName}
                  <Sparkles size={16} className="text-[#A5BCD6] hidden sm:inline shrink-0" />
                </h1>
                <span className="hidden sm:inline-block text-xs px-2.5 py-0.5 rounded-full bg-[#4A2E27] text-[#F5EFC6] border border-[#F5EFC6]/30 font-bold whitespace-nowrap shadow-sm">
                  {currentLangInfo?.nativeName || 'தமிழ்'}
                </span>
              </div>
              <p className="hidden sm:block text-xs text-[#D7CBBB] truncate m-0 p-0 font-medium">
                {t.tagline}
              </p>
            </div>
          </div>
        </div>

        {/* Right side: Accessibility Voice, SOS 181 (desktop), Language, Notifications, Privacy */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Main Speaker for Screen Announcement */}
          <SpeakerButton
            textToSpeak={voiceAnnouncement}
            langCode={currentLanguage}
            size="sm"
            ariaLabel="Hear page description"
            className="shadow-md sm:scale-110"
          />

          {/* Quick SOS 181 Emergency Call (shown on sm+; mobile has prominent 181 SOS in BottomNavBar) */}
          <button
            type="button"
            onClick={onOpenSafety}
            className="hidden sm:flex items-center gap-1 px-3 py-2 rounded-2xl bg-gradient-to-r from-[#4D0E12] via-[#7A1921] to-[#9B202A] hover:from-[#7A1921] hover:to-[#B52733] text-[#F5EFC6] font-extrabold text-xs shadow-md shadow-[#4D0E12]/50 border border-[#F5EFC6]/30 transition-transform active:scale-95 cursor-pointer"
            title="Helpline 181 - Women Emergency & Safety Center"
            aria-label="Women Emergency Helpline 181"
          >
            <ShieldAlert size={20} className="stroke-[2.5] text-[#F5EFC6] animate-pulse" />
            <span>181 SOS</span>
          </button>

          {/* Language Switcher */}
          <button
            type="button"
            onClick={onOpenLanguageModal}
            className="flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-[#36211C] text-[#F5EFC6] hover:bg-[#4A2E27] hover:border-[#F5EFC6]/40 border-2 border-[#4A2E27] transition-all text-[11px] sm:text-sm font-bold shadow-md cursor-pointer"
            title="Change language"
            aria-label="Change language"
          >
            <Globe className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] text-[#A5BCD6] stroke-[2.2]" />
            <span className="max-w-[52px] sm:max-w-none truncate">{currentLangInfo?.nativeName || 'Lang'}</span>
          </button>

          {/* Notifications Bell */}
          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl bg-[#36211C] text-[#F5EFC6] hover:bg-[#4A2E27] hover:border-[#F5EFC6]/40 border-2 border-[#4A2E27] transition-all shadow-md cursor-pointer"
            title="Notifications"
            aria-label={`Notifications (${unreadCount} unread)`}
          >
            <Bell className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] stroke-[2.2]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 sm:min-w-5 sm:h-5 px-1 bg-[#7A1921] text-[#F5EFC6] text-[10px] sm:text-[11px] font-extrabold rounded-full flex items-center justify-center border-2 border-[#231815] animate-pulse shadow-md">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Privacy & Safety Settings */}
          <button
            type="button"
            onClick={onOpenPrivacySettings}
            className="p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl bg-[#36211C] text-[#F5EFC6] hover:bg-[#4A2E27] hover:border-[#F5EFC6]/40 border-2 border-[#4A2E27] transition-all shadow-md cursor-pointer"
            title="Privacy and Safety"
            aria-label="Privacy and Safety settings"
          >
            <Shield className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] text-[#A5BCD6] stroke-[2.2]" />
          </button>
        </div>
      </div>
    </header>
  );
};
