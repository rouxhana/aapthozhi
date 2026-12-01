import React from 'react';
import {
  Camera,
  HeartHandshake,
  Home,
  Mic,
  PackageCheck,
  ShieldAlert,
} from 'lucide-react';
import { LanguageCode } from '../types';

interface BottomNavBarProps {
  currentScreen: string;
  onNavigate: (screen: any) => void;
  currentLanguage: LanguageCode;
  onQuickSpeak: () => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentScreen,
  onNavigate,
  currentLanguage,
  onQuickSpeak,
}) => {
  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      iconColor: 'text-[#F5EFC6]',
      activeBg: 'bg-[#4D0E12] border-[#7A1921]',
      aria: 'Go to Home Screen',
    },
    {
      id: 'mic-action',
      label: 'Speak',
      icon: Mic,
      isSpecialAction: true,
      aria: 'Speak your question or welfare need',
    },
    {
      id: 'point-and-ask',
      label: 'Camera',
      icon: Camera,
      iconColor: 'text-[#A5BCD6]',
      activeBg: 'bg-[#36211C] border-[#A5BCD6]',
      aria: 'Show AapThozhi any government letter or form',
    },
    {
      id: 'offline-plan',
      label: 'Papers',
      icon: PackageCheck,
      iconColor: 'text-[#F5EFC6]',
      activeBg: 'bg-[#4A2E27] border-[#F5EFC6]/50',
      aria: 'View saved offline documents checklist',
    },
    {
      id: 'trusted-helper',
      label: 'Helper',
      icon: HeartHandshake,
      iconColor: 'text-[#4D8B6F]',
      activeBg: 'bg-[#36211C] border-[#4D8B6F]',
      aria: 'Ask local ASHA or Sakhi community sister',
    },
    {
      id: 'safety-center',
      label: '181 SOS',
      icon: ShieldAlert,
      iconColor: 'text-[#C94C56]',
      activeBg: 'bg-[#4D0E12] border-[#9B202A]',
      aria: 'Emergency helpline and anti-fraud center',
    },
  ];

  return (
    <nav
      aria-label="Main Navigation Tools"
      className="fixed bottom-0 left-0 right-0 z-50 bg-[#231815]/95 backdrop-blur-2xl border-t-2 border-[#4A2E27] px-1 sm:px-4 pt-1.5 shadow-[0_-10px_35px_rgba(0,0,0,0.7)]"
      style={{ paddingBottom: 'max(0.45rem, env(safe-area-inset-bottom, 0.45rem))' }}
    >
      <div className="max-w-xl mx-auto flex items-center justify-between gap-0.5 sm:gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;

          if (item.isSpecialAction) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={onQuickSpeak}
                aria-label={item.aria}
                title={item.aria}
                className="relative -top-3.5 sm:-top-4 flex flex-col items-center justify-center focus:outline-none group cursor-pointer shrink-0 px-0.5"
              >
                <div className="w-12 h-12 sm:w-15 sm:h-15 rounded-full bg-gradient-to-tr from-[#4D0E12] via-[#7A1921] to-[#F5EFC6] text-[#F5EFC6] flex items-center justify-center shadow-2xl shadow-[#4D0E12]/80 ring-4 ring-[#231815] group-hover:scale-110 active:scale-95 transition-all border border-[#F5EFC6]/30">
                  <Mic className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5] animate-pulse text-[#F5EFC6]" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-black uppercase text-[#F5EFC6] tracking-normal sm:tracking-wider mt-0.5 bg-[#231815] px-1.5 sm:px-2 py-0.5 rounded-full border border-[#4A2E27] shadow-sm whitespace-nowrap">
                  Speak
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-label={item.aria}
              title={item.aria}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-0.5 sm:px-1 rounded-xl sm:rounded-2xl min-h-[48px] transition-all cursor-pointer ${
                isActive
                  ? `${item.activeBg} text-white font-extrabold shadow-lg border`
                  : 'text-[#B7BDD3] hover:text-white hover:bg-[#141B3B]/60'
              }`}
            >
              <div
                className={`p-1 sm:p-1.5 rounded-xl transition-transform ${
                  isActive ? 'scale-110 text-white' : `${item.iconColor} group-hover:scale-110`
                }`}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
              </div>
              <span
                className={`text-[9px] sm:text-[11px] font-black tracking-tight text-center leading-tight truncate w-full ${
                  isActive ? 'text-white' : 'text-[#B7BDD3]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
