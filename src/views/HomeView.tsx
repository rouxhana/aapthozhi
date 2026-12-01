import React, { useEffect, useState, useMemo } from 'react';
import {
  Baby,
  Camera,
  CheckCircle,
  ChevronRight,
  ExternalLink,
  FileText,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  HelpCircle,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  PersonStanding,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
} from 'lucide-react';
import { LanguageCode } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { SpeakerButton } from '../components/SpeakerButton';
import { speechService } from '../services/speechService';
import { voiceDetectionService } from '../services/voiceDetectionService';
import { MULTILINGUAL_SEARCH_MAP, matchesMultilingualSynonym } from '../services/schemeSearchService';
import { SCHEMES_DATABASE } from '../data/schemesDatabase';
import { WhatToSayModal } from '../components/WhatToSayModal';
import { ExternalLinkModal } from '../components/ExternalLinkModal';

export interface SchemeItem {
  id: number | string;
  slug_id?: string;
  scheme_name: string;
  category: string;
  who_is_it_for: string;
  main_benefit: string;
  documents_needed: string;
  how_to_apply: string;
  keywords: string[];
  state?: string;
  official_url?: string;
}

interface HomeViewProps {
  currentLanguage: LanguageCode;
  userName?: string;
  onSelectService: (serviceCategory: 'education' | 'maternity' | 'pension' | 'health') => void;
  onVoiceSearchQuery: (query: string) => void;
  onOpenPointAndAsk: () => void;
  onOpenTrustedHelper: () => void;
  onOpenSafetyCenter: () => void;
  onSelectSchemeId?: (schemeId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  currentLanguage,
  userName,
  onSelectService,
  onVoiceSearchQuery,
  onOpenPointAndAsk,
  onOpenTrustedHelper,
  onOpenSafetyCenter,
  onSelectSchemeId,
}) => {
  const [isMicActive, setIsMicActive] = useState(false);
  const [activeSpokenText, setActiveSpokenText] = useState('');
  const [allSchemes, setAllSchemes] = useState<SchemeItem[]>(SCHEMES_DATABASE);
  const [isLoading, setIsLoading] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [activeWhatToSayScheme, setActiveWhatToSayScheme] = useState<SchemeItem | null>(null);
  const [externalModalUrl, setExternalModalUrl] = useState<{ url: string; portalName: string } | null>(null);

  const t = TRANSLATIONS[currentLanguage] || TRANSLATIONS.en;
  const heroVoiceText = `${t.greetingWoman}. ${t.heroTellNeed}. ${t.heroSub}`;

  // Initial friendly audio greeting
  useEffect(() => {
    const timer = setTimeout(() => {
      speechService.speak(`${t.greetingWoman}. ${t.heroTellNeed}`, currentLanguage, 1.0);
    }, 400);
    return () => {
      clearTimeout(timer);
      speechService.stop();
    };
  }, [currentLanguage]);

  // Standard React useEffect hook to dynamically fetch schemes data from /all_schemes.json on component render
  useEffect(() => {
    setIsLoading(true);

    fetch('./all_schemes.json')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((data: SchemeItem[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setAllSchemes(data);
        }
      })
      .catch((err) => {
        console.warn('Relative ./all_schemes.json fetch failed, trying root path:', err);
        return fetch('/all_schemes.json')
          .then((res) => {
            if (!res.ok) throw new Error(`Relative fetch failed: ${res.status}`);
            return res.json();
          })
          .then((data: SchemeItem[]) => {
            if (Array.isArray(data) && data.length > 0) {
              setAllSchemes(data);
            }
          })
          .catch((fallbackErr) => {
            console.warn('Using bundled schemes fallback:', fallbackErr);
            setAllSchemes(SCHEMES_DATABASE);
          });
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  // Simple text filtering input match rule:
  // When users interact with the microphone state or search inputs, it quickly pulls matches from our database.
  const matchedSchemes = useMemo(() => {
    if (!allSchemes || allSchemes.length === 0) return [];

    let result = allSchemes;

    // Filter by category if selected
    if (selectedCategoryFilter !== 'All') {
      result = result.filter((s) =>
        (s.category || '').toLowerCase().includes(selectedCategoryFilter.toLowerCase())
      );
    }

    const query = searchInput.trim().toLowerCase();
    if (!query) {
      // Default view: show initial featured citizen schemes
      return result.slice(0, 10);
    }

    const rawTokens = query
      .replace(/[?,!.;:()"'“”‘’।؟،]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2);

    // Multilingual synonym expansion across ALL 14 Indian languages (safe matching, zero false positives)
    const matchedConcepts = new Set<string>();
    for (const [conceptKey, syns] of Object.entries(MULTILINGUAL_SEARCH_MAP)) {
      if (syns.some((syn) => matchesMultilingualSynonym(query, rawTokens, syn))) {
        matchedConcepts.add(conceptKey);
      }
    }

    const searchTerms = Array.from(new Set([...rawTokens.filter((t) => t.length >= 3 || !/^[a-z0-9]+$/.test(t)), ...matchedConcepts]));

    return result
      .filter((s) => {
        const name = (s.scheme_name || '').toLowerCase();
        const benefit = (s.main_benefit || '').toLowerCase();
        const who = (s.who_is_it_for || '').toLowerCase();
        const docs = (s.documents_needed || '').toLowerCase();
        const apply = (s.how_to_apply || '').toLowerCase();
        const cat = (s.category || '').toLowerCase();
        const kw = (s.keywords || []).map((k) => k.toLowerCase()).join(' ');

        return searchTerms.some(
          (t) =>
            name.includes(t) ||
            benefit.includes(t) ||
            who.includes(t) ||
            docs.includes(t) ||
            apply.includes(t) ||
            cat.includes(t) ||
            kw.includes(t)
        );
      })
      .slice(0, 12);
  }, [allSchemes, searchInput, selectedCategoryFilter]);



  // Microphone interaction: activates listening, speaks prompt, and updates text filter to pull matches
  const handleMicClick = () => {
    if (isMicActive) {
      setIsMicActive(false);
      voiceDetectionService.stopListening();
      return;
    }

    setIsMicActive(true);
    speechService.stop(); // Stop any audio so microphone hears ONLY the user's voice

    let captured = false;

    voiceDetectionService.startListening(
      (interim: string) => {
        if (interim) {
          captured = true;
          setActiveSpokenText(interim);
          setSearchInput(interim);
        }
      },
      (res: any) => {
        captured = true;
        setIsMicActive(false);
        const transcript = res?.transcript || res;
        if (transcript && typeof transcript === 'string' && transcript.trim()) {
          setActiveSpokenText(transcript.trim());
          setSearchInput(transcript.trim());
          onVoiceSearchQuery(transcript.trim());
        }
      },
      () => {
        // Recognition ended or cancelled without speech: do NOT inject default queries!
        setIsMicActive(false);
        setActiveSpokenText('');
      },
      currentLanguage
    );
  };



  const quickPillPrompts = [
    { label: '🌸 Sukanya Samriddhi (SSY)', query: 'sukanya' },
    { label: '🔥 Free Gas Cylinder (PMUY)', query: 'gas' },
    { label: '🎓 Pragati Scholarship (₹50k)', query: 'pragati' },
    { label: '🤱 Matru Vandana (₹5,000)', query: 'matru' },
    { label: '🧵 Free Sewing Machine', query: 'sewing' },
    { label: '🏥 Ayushman Bharat', query: 'ayushman' },
    { label: '👵 Old Age Pension', query: 'pension' },
  ];

  const categoryPills = [
    { label: 'All Schemes', value: 'All', icon: '🌟' },
    { label: 'Savings', value: 'Savings', icon: '💰' },
    { label: 'Gas / Cooking', value: 'Household', icon: '🔥' },
    { label: 'College Fees', value: 'College', icon: '🎓' },
    { label: 'Motherhood', value: 'Motherhood', icon: '🤱' },
    { label: 'Jobs / Skills', value: 'Jobs', icon: '🧵' },
  ];

  return (
    <div className="max-w-4xl mx-auto w-full px-3 sm:px-6 py-4 sm:py-8 space-y-6 sm:space-y-8 overflow-x-clip">
      {/* Hero Greeting Section */}
      <section className="text-center relative overflow-hidden pt-1">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#36211C] border border-[#4A2E27] text-[#A5BCD6] text-xs font-semibold mb-3 shadow-md">
          <Sparkles size={14} className="text-[#F5EFC6]" />
          <span>Dekho, Suno, Karo • See it. Hear it. Do it.</span>
        </div>

        <div className="flex items-center justify-center gap-2 mb-2">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#F5EFC6] font-display tracking-tight">
            {t.greetingWoman}
          </h2>
          <SpeakerButton
            textToSpeak={heroVoiceText}
            langCode={currentLanguage}
            size="md"
            ariaLabel="Hear greeting and instructions"
          />
        </div>

        <h3 className="text-xl sm:text-2xl font-bold text-[#F5EFC6] max-w-xl mx-auto leading-tight mb-2">
          {t.heroTellNeed}
        </h3>

        <p className="text-xs sm:text-sm text-[#D7CBBB] max-w-md mx-auto mb-6">
          {t.heroSub}
        </p>

        {/* Central Pulsing Microphone */}
        <div className="relative my-6 flex items-center justify-center">
          <div
            className={`absolute w-44 h-44 rounded-full border-2 border-[#4A2E27] ${
              isMicActive ? 'animate-ping duration-1000' : 'animate-pulse opacity-40'
            }`}
          />
          <div
            className={`absolute w-36 h-36 rounded-full bg-gradient-to-r from-[#4D0E12]/30 to-[#F5EFC6]/20 ${
              isMicActive ? 'animate-soundwave' : ''
            }`}
          />

          <button
            type="button"
            onClick={handleMicClick}
            disabled={isMicActive}
            className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xl border border-[#F5EFC6]/30 ${
              isMicActive
                ? 'bg-[#7A1921] text-[#F5EFC6] ring-8 ring-[#7A1921]/40 scale-105'
                : 'bg-gradient-to-tr from-[#4D0E12] via-[#7A1921] to-[#F5EFC6] text-[#F5EFC6] hover:scale-105 shadow-[#4D0E12]/80 ring-4 ring-[#F5EFC6]/30'
            }`}
            aria-label="Tap to speak your need"
          >
            <Mic size={44} className={isMicActive ? 'animate-bounce text-[#F5EFC6]' : 'text-[#F5EFC6]'} />
            <span className="text-[11px] font-extrabold tracking-wider uppercase mt-1 text-[#F5EFC6]">
              {isMicActive ? 'Listening...' : 'Tap & Speak'}
            </span>
          </button>
        </div>

        {/* Live speech feedback if active */}
        {isMicActive && (
          <div className="max-w-md mx-auto p-4 rounded-2xl bg-[#231815] border border-[#4A2E27] text-center animate-pulse mb-6">
            <span className="text-xs text-[#F5EFC6] font-bold uppercase tracking-wider block mb-1">
              🎙️ {t.listening}
            </span>
            <p className="text-sm font-medium text-[#F5EFC6] italic">
              {activeSpokenText ? `“${activeSpokenText}”` : 'Speak now in your own language…'}
            </p>
          </div>
        )}
      </section>

      {/* DYNAMIC SCHEMES DATABASE SEARCH & MATCH RESULTS */}
      <section className="space-y-4 sm:space-y-5 bg-[#231815] p-3.5 sm:p-7 rounded-2xl sm:rounded-3xl border-2 border-[#4A2E27] shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#36211C] text-[#A5BCD6] border border-[#4A2E27] text-xs font-bold mb-1.5">
              <Sparkles size={12} className="text-[#F5EFC6]" />
              <span>Live Database from /all_schemes.json</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#F5EFC6] font-display m-0">
              Government Schemes Matching Your Request
            </h3>
            <p className="text-xs text-[#D7CBBB] m-0 mt-0.5">
              Interact with the search input or microphone to quickly pull matches from our database.
            </p>
          </div>

          <span className="text-xs px-3 py-1.5 rounded-xl bg-[#4D8B6F]/20 text-[#A2D4BE] border border-[#4D8B6F]/40 font-bold self-start sm:self-auto">
            ⚡ {matchedSchemes.length} Matches Found
          </span>
        </div>

        {/* Text Filtering & Ask AI Search Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (searchInput.trim()) {
              onVoiceSearchQuery(searchInput.trim());
            }
          }}
          className="relative flex items-center"
        >
          <Search size={18} className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-[#F5EFC6] pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Ask anything or search schemes..."
            className={`w-full pl-10 sm:pl-11 ${
              searchInput.trim() ? 'pr-36 sm:pr-44' : 'pr-14 sm:pr-16'
            } py-3 sm:py-3.5 rounded-2xl bg-[#2D1A16] border-2 border-[#4A2E27] focus:border-[#F5EFC6] focus:outline-none text-[#F5EFC6] placeholder-[#8C7B6D] text-base sm:text-sm font-medium transition-all shadow-inner`}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 sm:gap-1.5">
            {searchInput.trim() && (
              <>
                <button
                  type="submit"
                  className="text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl bg-gradient-to-r from-[#4D0E12] to-[#7A1921] text-[#F5EFC6] hover:brightness-110 border border-[#F5EFC6]/30 transition-all cursor-pointer flex items-center gap-1 shadow-md whitespace-nowrap"
                  aria-label="Ask AapThozhi AI"
                  title="Get full AI answer in your language"
                >
                  <Sparkles size={13} className="text-[#A5BCD6]" />
                  <span>Ask AI</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="text-xs font-bold px-2 sm:px-2.5 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl bg-[#36211C] text-[#D7CBBB] hover:text-[#F5EFC6] border border-[#4A2E27] transition-colors cursor-pointer flex items-center"
                  aria-label="Clear search"
                  title="Clear search"
                >
                  ✕
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleMicClick}
              className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center min-w-[44px] min-h-[44px] ${
                isMicActive
                  ? 'bg-[#7A1921] text-[#F5EFC6] ring-4 ring-[#7A1921]/40 animate-pulse'
                  : 'bg-[#36211C] hover:bg-[#4D0E12] text-[#F5EFC6] border-2 border-[#4A2E27]'
              }`}
              title={isMicActive ? 'Listening... click to stop' : 'Click to speak search query'}
              aria-label="Microphone search"
            >
              {isMicActive ? <MicOff size={20} className="stroke-[2.5]" /> : <Mic size={20} className="stroke-[2.5]" />}
            </button>
          </div>
        </form>

        {/* Live Microphone State Banner */}
        {isMicActive && (
          <div className="p-3.5 rounded-2xl bg-[#4D0E12]/30 border-2 border-[#7A1921] flex items-center justify-between gap-3 text-[#F5EFC6] animate-pulse">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-[#7A1921] animate-ping shrink-0" />
              <div>
                <span className="text-xs font-extrabold text-[#F5EFC6] uppercase tracking-wider block">
                  🎤 Microphone Active • Listening to your request...
                </span>
                <span className="text-xs text-[#D7CBBB] font-medium">
                  {activeSpokenText ? `“${activeSpokenText}”` : 'Speak in your language (Tamil, Telugu, Hindi, Kannada, Marathi...)'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleMicClick}
              className="text-xs font-bold px-3 py-1.5 rounded-xl bg-[#7A1921] text-[#F5EFC6] hover:bg-[#9B202A] transition-colors shrink-0 cursor-pointer border border-[#F5EFC6]/25"
            >
              Done
            </button>
          </div>
        )}

        {/* Quick Suggestion Pills */}
        <div className="flex flex-wrap gap-1.5">
          {quickPillPrompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSearchInput(p.query)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                searchInput.toLowerCase().includes(p.query.toLowerCase())
                  ? 'bg-[#4D0E12] text-[#F5EFC6] border-[#F5EFC6]/50 shadow-md shadow-[#4D0E12]/50'
                  : 'bg-[#36211C] text-[#D7CBBB] hover:text-[#F5EFC6] border-[#4A2E27] hover:bg-[#4A2E27]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Category Tabs with big icons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categoryPills.map((cat, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedCategoryFilter(cat.value)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border-2 cursor-pointer ${
                selectedCategoryFilter === cat.value
                  ? 'bg-gradient-to-r from-[#4D0E12] to-[#7A1921] text-[#F5EFC6] border-[#F5EFC6]/50 shadow-lg shadow-[#4D0E12]/40'
                  : 'bg-[#36211C] text-[#D7CBBB] hover:text-[#F5EFC6] border-[#4A2E27] hover:bg-[#4A2E27] hover:border-[#4A2E27]'
              }`}
            >
              <span className="text-base leading-none">{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-6 text-[#D7CBBB] text-sm font-semibold">
            <Loader2 size={20} className="animate-spin text-[#A5BCD6]" />
            <span>Fetching latest government schemes from /all_schemes.json...</span>
          </div>
        )}

        {/* Empty State */}
        {matchedSchemes.length === 0 && !isLoading && (
          <div className="p-8 text-center rounded-3xl bg-[#36211C] border border-[#A5BCD6]/30 space-y-3">
            <HelpCircle size={40} className="mx-auto text-[#A5BCD6]" />
            <h4 className="text-lg font-serif font-bold text-[#F5EFC6] m-0">No schemes matched "{searchInput}"</h4>
            <p className="text-xs text-[#D7CBBB] max-w-md mx-auto m-0">
              Try typing keywords like <strong>gas</strong>, <strong>sewing machine</strong>, <strong>daughter</strong>, <strong>college</strong>, or tap the button below to view all schemes.
            </p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {searchInput.trim() && (
                <button
                  type="button"
                  onClick={() => onVoiceSearchQuery(searchInput.trim())}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#4D0E12] to-[#7A1921] hover:brightness-110 border border-[#F5EFC6]/40 text-[#F5EFC6] text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Sparkles size={14} className="text-[#A5BCD6]" />
                  <span>Ask AapThozhi AI Instead</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSelectedCategoryFilter('All');
                }}
                className="px-4 py-2 rounded-xl bg-[#231815] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 text-[#F5EFC6] text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                <RotateCcw size={14} />
                <span>Show All Schemes</span>
              </button>
            </div>
          </div>
        )}

        {/* Matched Schemes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {matchedSchemes.map((scheme) => {
            const voiceText = `${scheme.scheme_name}. For: ${scheme.who_is_it_for}. Main benefit: ${scheme.main_benefit}. Documents needed: ${scheme.documents_needed}. How to apply: ${scheme.how_to_apply}.`;

            return (
              <div
                key={scheme.id}
                className="p-5 rounded-3xl bg-gradient-to-br from-[#36211C] to-[#231815] border-2 border-[#4A2E27] hover:border-[#F5EFC6]/50 transition-all flex flex-col justify-between shadow-xl group"
              >
                <div>
                  {/* Top Bar: Category badge & Audio Speaker */}
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div>
                      <span className="inline-block text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-0.5 rounded-full bg-[#4A2E27] text-[#F5EFC6] border border-[#F5EFC6]/25 mb-1">
                        {scheme.category}
                      </span>
                      <h4 className="text-lg font-bold text-[#F5EFC6] group-hover:text-[#FFF8D4] transition-colors leading-snug m-0">
                        {scheme.scheme_name}
                      </h4>
                    </div>
                    <SpeakerButton
                      textToSpeak={voiceText}
                      langCode={currentLanguage}
                      size="sm"
                      ariaLabel={`Listen to ${scheme.scheme_name}`}
                    />
                  </div>

                  {/* Who is it for */}
                  <div className="p-2.5 rounded-xl bg-[#231815] border border-[#4A2E27] mb-2.5 flex items-start gap-2">
                    <span className="text-xs font-bold text-[#A5BCD6] shrink-0 mt-0.5">👤 For:</span>
                    <p className="text-xs text-[#D7CBBB] font-medium m-0 leading-relaxed">
                      {scheme.who_is_it_for}
                    </p>
                  </div>

                  {/* Main Benefit */}
                  <div className="p-3 rounded-2xl bg-[#4D0E12]/35 border border-[#7A1921] mb-2.5">
                    <span className="text-[11px] font-extrabold uppercase text-[#F5EFC6] block mb-0.5 flex items-center gap-1">
                      <Sparkles size={12} className="text-[#A5BCD6]" />
                      <span>Main Benefit</span>
                    </span>
                    <p className="text-xs sm:text-sm text-[#F5EFC6] font-semibold m-0 leading-relaxed">
                      {scheme.main_benefit}
                    </p>
                  </div>

                  {/* Documents Needed */}
                  <div className="mb-2.5">
                    <span className="text-[11px] font-bold uppercase text-[#F5EFC6] block mb-1 flex items-center gap-1">
                      <FileText size={12} className="text-[#A5BCD6]" />
                      <span>Documents Needed:</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {scheme.documents_needed.split(',').map((doc, dIdx) => (
                        <span
                          key={dIdx}
                          className="text-[11px] px-2 py-0.5 rounded-lg bg-[#231815] text-[#D7CBBB] border border-[#4A2E27] flex items-center gap-1"
                        >
                          <CheckCircle size={10} className="text-[#4D8B6F]" />
                          {doc.trim()}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* How to Apply */}
                  <div className="mb-3">
                    <span className="text-[11px] font-bold uppercase text-[#A5BCD6] block mb-1 flex items-center gap-1">
                      <MapPin size={12} />
                      <span>How to Apply:</span>
                    </span>
                    <p className="text-xs text-[#D7CBBB] m-0 italic leading-relaxed">
                      {scheme.how_to_apply}
                    </p>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="pt-3 border-t border-[#4A2E27] flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setActiveWhatToSayScheme(scheme)}
                    className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-[#231815] hover:bg-[#36211C] border-2 border-[#4A2E27] hover:border-[#F5EFC6]/40 text-xs font-bold text-[#F5EFC6] hover:text-white flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span className="text-base">💬</span>
                    <span>What to Say</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {scheme.official_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setExternalModalUrl({
                            url: scheme.official_url || '',
                            portalName: scheme.scheme_name,
                          })
                        }
                        className="p-2 rounded-xl bg-[#231815] hover:bg-[#36211C] border-2 border-[#4A2E27] hover:border-[#F5EFC6]/40 text-[#A5BCD6] hover:text-[#F5EFC6] transition-all cursor-pointer"
                        title="Open official portal"
                        aria-label="Official government portal"
                      >
                        <ExternalLink size={18} className="stroke-[2.2]" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectSchemeId) {
                          onSelectSchemeId(scheme.slug_id || String(scheme.id));
                        } else {
                          onSelectService('education');
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#4D0E12] to-[#7A1921] hover:from-[#7A1921] hover:to-[#9B202A] text-[#F5EFC6] text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#4D0E12]/50 border border-[#F5EFC6]/30"
                    >
                      <span className="text-base">📖</span>
                      <span>Full Guide</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Big Illustrated Service Portals */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#F5EFC6] font-display m-0">
              Essential Welfare Categories
            </h3>
            <p className="text-xs text-[#D7CBBB] m-0">
              Tap any card to hear explanation & view step-by-step guidance
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#4A2E27] text-[#F5EFC6] border border-[#F5EFC6]/25 font-medium">
            4 Core Portals
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Education */}
          <div
            onClick={() => onSelectService('education')}
            className="group relative p-5 rounded-3xl bg-gradient-to-br from-[#36211C] to-[#231815] border-2 border-[#4A2E27] hover:border-[#F5EFC6]/50 hover:shadow-2xl hover:shadow-[#4D0E12]/30 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4D0E12]/60 to-[#36211C] border border-[#F5EFC6]/30 flex items-center justify-center text-[#F5EFC6] group-hover:scale-110 transition-transform shadow-md">
                <GraduationCap size={36} />
              </div>
              <SpeakerButton
                textToSpeak={`${t.educationCard}. Financial grant, uniforms, textbook support and school fee assistance for your daughter.`}
                langCode={currentLanguage}
                size="sm"
              />
            </div>

            <div>
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#A5BCD6] block mb-0.5">
                Balika Shiksha
              </span>
              <h4 className="text-xl font-extrabold text-[#F5EFC6] group-hover:text-[#FFF8D4] transition-colors">
                {t.educationCard}
              </h4>
              <p className="text-xs text-[#D7CBBB] mt-1 leading-relaxed">
                School grants, uniforms, bicycles & higher secondary support for girl children.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#4A2E27] flex items-center justify-between text-xs font-semibold text-[#A5BCD6]">
              <span>View eligibility & documents</span>
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform text-[#F5EFC6]" />
            </div>
          </div>

          {/* Card 2: Mother & Child */}
          <div
            onClick={() => onSelectService('maternity')}
            className="group relative p-5 rounded-3xl bg-gradient-to-br from-[#36211C] to-[#231815] border-2 border-[#4A2E27] hover:border-[#F5EFC6]/50 hover:shadow-2xl hover:shadow-[#4D0E12]/30 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7A1921]/40 to-[#36211C] border border-[#A5BCD6]/40 flex items-center justify-center text-[#A5BCD6] group-hover:scale-110 transition-transform shadow-md">
                <Baby size={36} />
              </div>
              <SpeakerButton
                textToSpeak={`${t.maternityCard}. Nutritional support, cash grants, and free ante-natal healthcare for mothers and babies.`}
                langCode={currentLanguage}
                size="sm"
              />
            </div>

            <div>
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#F5EFC6] block mb-0.5">
                Matru Vandana
              </span>
              <h4 className="text-xl font-extrabold text-[#F5EFC6] group-hover:text-[#FFF8D4] transition-colors">
                {t.maternityCard}
              </h4>
              <p className="text-xs text-[#D7CBBB] mt-1 leading-relaxed">
                ₹5,000–₹6,000 direct nutrition cash grant, free checkups & MCP child card.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#4A2E27] flex items-center justify-between text-xs font-semibold text-[#A5BCD6]">
              <span>View eligibility & documents</span>
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform text-[#F5EFC6]" />
            </div>
          </div>

          {/* Card 3: Pension */}
          <div
            onClick={() => onSelectService('pension')}
            className="group relative p-5 rounded-3xl bg-gradient-to-br from-[#36211C] to-[#231815] border-2 border-[#4A2E27] hover:border-[#F5EFC6]/50 hover:shadow-2xl hover:shadow-[#4D0E12]/30 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4A2E27] to-[#231815] border border-[#F5EFC6]/40 flex items-center justify-center text-[#F5EFC6] group-hover:scale-110 transition-transform shadow-md">
                <PersonStanding size={36} />
              </div>
              <SpeakerButton
                textToSpeak={`${t.pensionCard}. Monthly direct bank pension for elderly women, widows, and single mothers.`}
                langCode={currentLanguage}
                size="sm"
              />
            </div>

            <div>
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#F5EFC6] block mb-0.5">
                Social Security
              </span>
              <h4 className="text-xl font-extrabold text-[#F5EFC6] group-hover:text-[#FFF8D4] transition-colors">
                {t.pensionCard}
              </h4>
              <p className="text-xs text-[#D7CBBB] mt-1 leading-relaxed">
                Direct monthly cash deposit to bank or post office for senior & widowed women.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#4A2E27] flex items-center justify-between text-xs font-semibold text-[#A5BCD6]">
              <span>View eligibility & documents</span>
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform text-[#F5EFC6]" />
            </div>
          </div>

          {/* Card 4: Health */}
          <div
            onClick={() => onSelectService('health')}
            className="group relative p-5 rounded-3xl bg-gradient-to-br from-[#36211C] to-[#231815] border-2 border-[#4A2E27] hover:border-[#F5EFC6]/50 hover:shadow-2xl hover:shadow-[#4D0E12]/30 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4D8B6F]/30 to-[#231815] border border-[#4D8B6F]/40 flex items-center justify-center text-[#A2D4BE] group-hover:scale-110 transition-transform shadow-md">
                <HeartPulse size={36} />
              </div>
              <SpeakerButton
                textToSpeak={`${t.healthCard}. Cashless hospital treatment up to 5 lakh rupees per family per year under Ayushman Arogya.`}
                langCode={currentLanguage}
                size="sm"
              />
            </div>

            <div>
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#A2D4BE] block mb-0.5">
                Ayushman Arogya
              </span>
              <h4 className="text-xl font-extrabold text-[#F5EFC6] group-hover:text-[#FFF8D4] transition-colors">
                {t.healthCard}
              </h4>
              <p className="text-xs text-[#D7CBBB] mt-1 leading-relaxed">
                Cashless hospitalisation coverage up to ₹5,00,000 for surgeries & family health.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#4A2E27] flex items-center justify-between text-xs font-semibold text-[#A5BCD6]">
              <span>View eligibility & documents</span>
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform text-[#F5EFC6]" />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Shortcuts: Point & Ask, Trusted Helper, Safety Center */}
      <section className="grid grid-cols-3 gap-2 sm:gap-3">
        {/* Point & Ask */}
        <button
          type="button"
          onClick={onOpenPointAndAsk}
          className="p-2.5 sm:p-4 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#36211C] to-[#231815] hover:from-[#4A2E27] hover:to-[#36211C] border-2 border-[#4A2E27] hover:border-[#A5BCD6] flex flex-col items-center gap-1.5 sm:gap-2.5 text-center transition-all group cursor-pointer shadow-lg hover:shadow-xl"
          aria-label="Point camera at any government paper"
          title="Point & Ask: Show AapThozhi a paper"
        >
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#231815] border-2 border-[#A5BCD6]/40 flex items-center justify-center text-[#A5BCD6] group-hover:scale-110 transition-transform shadow-md">
            <Camera className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
          </div>
          <div>
            <span className="text-[11px] sm:text-xs font-extrabold text-[#F5EFC6] block">Point & Ask</span>
            <span className="text-[10px] text-[#D7CBBB] leading-tight block">Show paper</span>
          </div>
        </button>

        {/* Trusted Helper */}
        <button
          type="button"
          onClick={onOpenTrustedHelper}
          className="p-2.5 sm:p-4 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#36211C] to-[#231815] hover:from-[#4A2E27] hover:to-[#36211C] border-2 border-[#4A2E27] hover:border-[#4D8B6F] flex flex-col items-center gap-1.5 sm:gap-2.5 text-center transition-all group cursor-pointer shadow-lg hover:shadow-xl"
          aria-label="Ask a trusted ASHA or Sakhi helper"
          title="Trusted Helper: ASHA / Sakhi community"
        >
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#231815] border-2 border-[#4D8B6F]/40 flex items-center justify-center text-[#A2D4BE] group-hover:scale-110 transition-transform shadow-md">
            <HeartHandshake className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
          </div>
          <div>
            <span className="text-[11px] sm:text-xs font-extrabold text-[#F5EFC6] block">Helper</span>
            <span className="text-[10px] text-[#D7CBBB] leading-tight block">ASHA / Sakhi</span>
          </div>
        </button>

        {/* Safety & Fraud Protection */}
        <button
          type="button"
          onClick={onOpenSafetyCenter}
          className="p-2.5 sm:p-4 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#36211C] to-[#231815] hover:from-[#4A2E27] hover:to-[#36211C] border-2 border-[#4A2E27] hover:border-[#C94C56] flex flex-col items-center gap-1.5 sm:gap-2.5 text-center transition-all group cursor-pointer shadow-lg hover:shadow-xl"
          aria-label="Emergency 181 helpline and safety center"
          title="Safety 181: Emergency & Fraud protection"
        >
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#231815] border-2 border-[#C94C56]/40 flex items-center justify-center text-[#C94C56] group-hover:scale-110 transition-transform shadow-md">
            <Shield className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
          </div>
          <div>
            <span className="text-[11px] sm:text-xs font-extrabold text-[#F5EFC6] block">181 Safety</span>
            <span className="text-[10px] text-[#D7CBBB] leading-tight block">Zero-fraud</span>
          </div>
        </button>
      </section>

      {/* Modal: What to say at the counter */}
      {activeWhatToSayScheme && (
        <WhatToSayModal
          isOpen={!!activeWhatToSayScheme}
          onClose={() => setActiveWhatToSayScheme(null)}
          schemeTitle={activeWhatToSayScheme.scheme_name}
          messageText={`Namaste. I am applying for ${activeWhatToSayScheme.scheme_name}. I have brought my ${activeWhatToSayScheme.documents_needed}. Please help me with the application form.`}
          currentLanguage={currentLanguage}
        />
      )}

      {/* Modal: External Link Modal with Safety Check */}
      {externalModalUrl && (
        <ExternalLinkModal
          isOpen={!!externalModalUrl}
          onClose={() => setExternalModalUrl(null)}
          scheme={{
            id: 'external-portal',
            title: externalModalUrl.portalName,
            category: 'education',
            description: `Official government portal for ${externalModalUrl.portalName}`,
            tagline: 'Official government portal',
            benefits: [],
            eligibility: [],
            documents: [],
            officialUrl: externalModalUrl.url,
            officialPortalName: externalModalUrl.portalName,
            offlineCenterTypes: [],
            whatToSayText: '',
            slowExplanationSteps: [],
          }}
          currentLanguage={currentLanguage}
          onSavePlan={() => {}}
        />
      )}
    </div>
  );
};
