import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { speechService } from '../services/speechService';
import { LanguageCode } from '../types';

interface SpeakerButtonProps {
  textToSpeak: string;
  langCode?: LanguageCode;
  customSpeechLang?: string;
  speed?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  ariaLabel?: string;
  showText?: boolean;
  buttonLabel?: string;
}

export const SpeakerButton: React.FC<SpeakerButtonProps> = ({
  textToSpeak,
  langCode = 'ta',
  customSpeechLang,
  speed = 1.0,
  className = '',
  size = 'md',
  ariaLabel = 'Listen to voice guidance',
  showText = false,
  buttonLabel = 'Hear',
}) => {
  const [isPlayingThis, setIsPlayingThis] = useState(false);

  useEffect(() => {
    const unsubscribe = speechService.subscribe((state) => {
      setIsPlayingThis(state.isSpeaking && state.currentText === textToSpeak);
    });
    return unsubscribe;
  }, [textToSpeak]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlayingThis) {
      speechService.stop();
    } else {
      speechService.speak(textToSpeak, langCode, speed, undefined, customSpeechLang);
    }
  };

  const sizeClasses = {
    sm: 'p-1.5 text-xs gap-1',
    md: 'p-2 text-sm gap-1.5',
    lg: 'p-3 text-base gap-2',
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24,
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      title={isPlayingThis ? 'Stop audio' : 'Listen with voice'}
      className={`inline-flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer ${
        isPlayingThis
          ? 'bg-[#F5EFC6] text-[#231815] ring-4 ring-[#F5EFC6]/40 animate-pulse font-bold shadow-lg'
          : 'bg-[#36211C] text-[#A5BCD6] hover:bg-[#4D0E12] hover:text-[#F5EFC6] border border-[#4A2E27] shadow-sm'
      } ${sizeClasses[size]} ${className}`}
    >
      {isPlayingThis ? (
        <VolumeX size={iconSizes[size]} className="animate-bounce" />
      ) : (
        <Volume2 size={iconSizes[size]} />
      )}
      {showText && <span>{isPlayingThis ? 'Stop' : buttonLabel}</span>}
      {isPlayingThis && (
        <span className="flex gap-0.5 items-center ml-0.5">
          <span className="w-1 h-3 bg-[#231815] rounded-full animate-wave-bar" />
          <span className="w-1 h-4 bg-[#231815] rounded-full animate-wave-bar [animation-delay:0.2s]" />
          <span className="w-1 h-2 bg-[#231815] rounded-full animate-wave-bar [animation-delay:0.4s]" />
        </span>
      )}
    </button>
  );
};
