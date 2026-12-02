import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  ChevronRight,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  StopCircle,
  User,
  Volume2,
} from 'lucide-react';
import { LanguageCode } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { SCHEMES_DATA, getLocalizedScheme } from '../data/schemes';
import { SpeakerButton } from '../components/SpeakerButton';
import { ExplainSlowlyModal } from '../components/ExplainSlowlyModal';
import { speechService, playAapThozhiVoice } from '../services/speechService';
import { aapThozhiAIService } from '../services/aapThozhiAIService';
import { geminiService } from '../services/geminiService';
import { voiceDetectionService } from '../services/voiceDetectionService';
import { schemeDatabaseService } from '../services/schemeDatabaseService';

export { playAapThozhiVoice };

// ─────────────────────────────────────────────────────────────────
// Localized opening greetings from AapThozhi (warm, polite, respectful)
// AAPTHOZHI ASKS HOW SHE CAN HELP — NO DEFAULT USER QUESTIONS!
// ─────────────────────────────────────────────────────────────────
const ASSISTANT_WELCOME_MESSAGES: Record<LanguageCode, string> = {
  ta: 'வணக்கம்! நான் உங்கள் ஆப்தோழி. உங்களுக்கு என்ன உதவி வேண்டும்? கீழே உள்ள மைக் பட்டனை அழுத்தி உங்கள் குரலில் பேசுங்கள் அல்லது தட்டச்சு செய்யுங்கள்.',
  hi: 'नमस्ते! मैं आपकी आपथोझी हूँ। आपको किस योजना या मदद की ज़रूरत है? नीचे माइक बटन दबाकर अपनी आवाज़ में बोलिए या टाइप कीजिए।',
  te: 'నమస్కారం! నేను మీ ఆప్తతోళిని. మీకు ఎలాంటి సహాయం లేదా పథకం కావాలి? కింద ఉన్న మైక్ బటన్ నొక్కి మీ స్వంత మాటల్లో మాట్లాడండి.',
  bn: 'নমস্কার! আমি আপনার আপথোঝি। আপনার কী সাহায্য বা সরকারি প্রকল্প দরকার? নিচে মাইক বোতাম টিপে আপনার নিজের ভাষায় কথা বলুন।',
  mr: 'नमस्कार! मी तुमची आपथोझी आहे. तुम्हाला कोणत्या योजनेची किंवा मदतीची गरज आहे? खालील माईक बटण दाबून आपल्या भाषेत बोला.',
  kn: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಆಪ್ತತೋಳಿ. ನಿಮಗೆ ಯಾವ ಯೋಜನೆ ಅಥವಾ ಸಹಾಯ ಬೇಕು? ಕೆಳಗಿರುವ ಮೈಕ್ ಬಟನ್ ಒತ್ತಿ ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ಕೇಳಿ.',
  gu: 'નમસ્તે! હું તમારી આપથોઝી છું. તમને કઈ સરકારી યોજના કે સહાય જોઈએ છે? નીચે માઈક બટન દબાવીને તમારી ભાષામાં બોલો.',
  ml: 'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ ആപ്തോഴി. നിങ്ങൾക്ക് എന്ത് പദ്ധതിയോ സഹായമോ ആണ് വേണ്ടത്? താഴെയുള്ള മൈക്ക് ബട്ടൺ അമർത്തി സംസാരിക്കൂ.',
  pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡੀ ਆਪਥੋਜ਼ੀ ਹਾਂ। ਤੁਹਾਨੂੰ ਕਿਸ ਯੋਜਨਾ ਜਾਂ ਮਦਦ ਦੀ ਲੋੜ ਹੈ? ਹੇਠਾਂ ਮਾਈਕ ਬਟਨ ਦਬਾ ਕੇ ਆਪਣੀ ਬੋਲੀ ਵਿੱਚ ਪੁੱਛੋ।',
  od: 'ନମସ୍କାର! ମୁଁ ଆପଣଙ୍କ ଆପଥୋଝି। ଆପଣଙ୍କୁ କେଉଁ ସରକାରୀ ଯୋଜନା ବା ସହାୟତା ଦରକାର? ତଳେ ଥିବା ମାଇକ୍ ବଟନ୍ ଦବାଇ ନିଜ ଭାଷାରେ କୁହନ୍ତୁ।',
  as: 'নমস্কাৰ! মই আপোনাৰ আপথোজী। আপোনাক কি আঁচনি বা সাহায্য লাগে? তলৰ মাইক বুটাম টিপি আপোনাৰ নিজৰ ভাষাত কওক।',
  ur: 'سلام! میں آپ کی آپ تھوزی ہوں۔ آپ کو کون سی اسکیم یا مدد چاہیے؟ نیچے مائیک کا بٹن دبا کر اپنی زبان میں پوچھیے۔',
  hinglish: 'Namaste! Main aapki AapThozhi hoon. Aapko kis scheme ya madad ki zaroorat hai? Neeche mic button dabakar apni bhasha mein boliye.',
  en: 'Hello! I am your AapThozhi. How can I help you today? Tap the microphone button below to speak or type in any language.',
};

// "Thinking" messages per language
const THINKING_MESSAGES: Record<LanguageCode, string> = {
  ta: '🤔 யோசிக்கிறேன்…',
  hi: '🤔 सोच रही हूँ…',
  te: '🤔 ఆలోచిస్తున్నాను…',
  bn: '🤔 ভাবছি…',
  mr: '🤔 विचार करते आहे…',
  kn: '🤔 ಯೋಚಿಸುತ್ತಿದ್ದೇನೆ…',
  gu: '🤔 વિચારી રહી છું…',
  ml: '🤔 ആലോചിക്കുന്നു…',
  pa: '🤔 ਸੋਚ ਰਹੀ ਹਾਂ…',
  od: '🤔 ଭାବୁଛି…',
  as: '🤔 ভাবিছোঁ…',
  ur: '🤔 سوچ رہی ہوں…',
  hinglish: '🤔 Soch rahi hoon…',
  en: '🤔 Thinking…',
};

// "Listening" indicator per language
const LISTENING_LABELS: Record<LanguageCode, string> = {
  ta: '🎙️ கேட்கிறேன்…',
  hi: '🎙️ सुन रही हूँ…',
  te: '🎙️ వింటున్నాను…',
  bn: '🎙️ শুনছি…',
  mr: '🎙️ ऐकतेय…',
  kn: '🎙️ ಕೇಳುತ್ತಿದ್ದೇನೆ…',
  gu: '🎙️ સાંભળી રહ્યા…',
  ml: '🎙️ കേൾക്കുന്നു…',
  pa: '🎙️ ਸੁਣ ਰਹੀ ਹਾਂ…',
  od: '🎙️ ଶୁଣୁଛି…',
  as: '🎙️ শুনিছোঁ…',
  ur: '🎙️ سن رہی ہوں…',
  hinglish: '🎙️ Sun rahi hoon…',
  en: '🎙️ Listening…',
};

// Localized input placeholder per language (all 14 languages)
const INPUT_PLACEHOLDERS: Record<LanguageCode, string> = {
  ta: 'உங்கள் கேள்வியை இங்கே தட்டச்சு செய்யுங்கள் அல்லது பேசுங்கள்...',
  hi: 'यहाँ अपना सवाल टाइप करें या बोलें...',
  te: 'మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి లేదా మాట్లాడండి...',
  bn: 'আপনার প্রশ্ন এখানে টাইপ করুন বা বলুন...',
  mr: 'तुमचा प्रश्न येथे टाइप करा किंवा बोला...',
  kn: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಟೈప్ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ...',
  gu: 'તમારો પ્રશ્ન અહીં ટાઈપ કરો અથવા બોલો...',
  ml: 'നിങ്ങളുടെ ചോദ്യം ഇവിടെ ടൈപ്പ് ചെയ്യൂ അല്ലെങ്കിൽ സംസാരിക്കൂ...',
  pa: 'ਆਪਣਾ ਸਵਾਲ ਇੱਥੇ ਟਾਈਪ ਕਰੋ ਜਾਂ ਬੋਲੋ...',
  od: 'ଆପଣଙ୍କ ପ୍ରଶ୍ନ ଏଠାରେ ଟାଇପ୍ କରନ୍ତୁ ବା କୁହନ୍ତୁ...',
  as: 'আপোনাৰ প্ৰশ্ন ইয়াত টাইপ কৰক বা কওক...',
  ur: 'اپنا سوال یہاں ٹائپ کریں یا بولیں...',
  hinglish: 'Apna sawaal yahan type karein ya bolein...',
  en: 'Type or speak your question in any language…',
};

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'thinking';
  text: string;
  audioText: string;
  detectedLanguage?: LanguageCode;
  languageName?: string;
  customSpeechLang?: string;
  schemeIdTarget?: string;
  matchedSchemes?: { id: string; name: string }[];
  showSchemeAction?: boolean;
  source?: 'gemini-api' | 'local-dataset' | 'offline';
}

interface ChatConversationViewProps {
  currentLanguage: LanguageCode;
  initialQuery?: string;
  onOpenScheme: (schemeId: string) => void;
  onBack: () => void;
}

export const ChatConversationView: React.FC<ChatConversationViewProps> = ({
  currentLanguage,
  initialQuery,
  onOpenScheme,
  onBack,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSlowModalOpen, setIsSlowModalOpen] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const handledInitialQueryRef = useRef<string>('');
  const activeChatLangRef = useRef<LanguageCode>(currentLanguage);
  const hasUserMessagesRef = useRef<boolean>(false);

  // Sync activeChatLangRef when user explicitly switches app language
  useEffect(() => {
    activeChatLangRef.current = currentLanguage;
  }, [currentLanguage]);

  const t = TRANSLATIONS[currentLanguage] || TRANSLATIONS.en;
  const latestSchemeId = [...messages].reverse().find((m) => m.schemeIdTarget)?.schemeIdTarget;
  const rawActiveScheme =
    (latestSchemeId ? schemeDatabaseService.getSchemeById(latestSchemeId) : undefined) ||
    SCHEMES_DATA[0];
  const currentScheme = getLocalizedScheme(rawActiveScheme, currentLanguage);

  // Subscribe to speech service state
  useEffect(() => {
    const unsub = speechService.subscribe((state) => {
      setIsSpeaking(state.isSpeaking);
    });
    return unsub;
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // ── Initial load: clean opening greeting or initialQuery (never wipes active chat on lang switch) ─────
  useEffect(() => {
    const trimmedInitial = (initialQuery || '').trim();

    if (trimmedInitial) {
      if (handledInitialQueryRef.current === trimmedInitial) return;
      handledInitialQueryRef.current = trimmedInitial;
      geminiService.clearHistory();
      sendMessage(trimmedInitial);
      return () => {
        speechService.stop();
      };
    }

    // If user already started chatting, do NOT wipe their messages when switching UI language
    if (hasUserMessagesRef.current) return;

    geminiService.clearHistory();
    const welcomeText = ASSISTANT_WELCOME_MESSAGES[currentLanguage] || ASSISTANT_WELCOME_MESSAGES.en;
    const welcomeMsg: ChatMessage = {
      id: 'msg-welcome',
      sender: 'assistant',
      text: welcomeText,
      audioText: welcomeText,
      detectedLanguage: currentLanguage,
      source: 'local-dataset',
    };
    setMessages([welcomeMsg]);
    setIsThinking(false);

    const timer = setTimeout(() => {
      speechService.speak(welcomeText, currentLanguage, 1.0);
    }, 450);

    return () => {
      clearTimeout(timer);
      speechService.stop();
    };
  }, [initialQuery, currentLanguage]);

  // ── Reset chat cleanly for a brand-new conversation ───────────────────────
  const handleNewChat = () => {
    speechService.stop();
    geminiService.clearHistory();
    hasUserMessagesRef.current = false;
    handledInitialQueryRef.current = '';
    activeChatLangRef.current = currentLanguage;
    const welcomeText = ASSISTANT_WELCOME_MESSAGES[currentLanguage] || ASSISTANT_WELCOME_MESSAGES.en;
    setMessages([
      {
        id: `msg-welcome-${Date.now()}`,
        sender: 'assistant',
        text: welcomeText,
        audioText: welcomeText,
        detectedLanguage: currentLanguage,
        source: 'local-dataset',
      },
    ]);
    setIsThinking(false);
  };

  // ── Send any message (typed or voice): detects language once & gets separate, accurate AI answer(s) ────
  const sendMessage = async (query: string) => {
    if (!query.trim() || isThinking) return;

    hasUserMessagesRef.current = true;

    // Detect language dynamically from the user's actual question (supports ALL 14+ languages)
    const detection = await voiceDetectionService.detectLanguageAsync(
      query,
      activeChatLangRef.current || currentLanguage
    );
    const detectedLang = detection.detectedLang;
    activeChatLangRef.current = detectedLang;

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      text: query,
      audioText: query,
      detectedLanguage: detectedLang,
      languageName: detection.scriptName,
      customSpeechLang: detection.customSpeechLang,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsThinking(true);
    speechService.stop();

    // Pass pre-computed detection to AI engine (no duplicate API call)
    const aiRes = await aapThozhiAIService.generateResponseAsync(query, detectedLang, detection);
    setIsThinking(false);

    const schemeActions = (aiRes.matchedSchemes || (aiRes.matchedScheme ? [aiRes.matchedScheme] : []))
      .slice(0, 3)
      .map((s) => ({
        id: s.slug_id || String(s.id),
        name: s.scheme_name,
      }));

    const assistantMsg: ChatMessage = {
      id: `msg-a-${Date.now()}`,
      sender: 'assistant',
      text: aiRes.responseText,
      audioText: aiRes.audioText,
      detectedLanguage: aiRes.detectedLanguage,
      languageName: aiRes.languageName,
      customSpeechLang: aiRes.customSpeechLang,
      schemeIdTarget: schemeActions[0]?.id,
      matchedSchemes: schemeActions.length > 0 ? schemeActions : undefined,
      showSchemeAction: schemeActions.length > 0,
      source: aiRes.source || (geminiService.isAvailable() ? 'gemini-api' : 'offline'),
    };
    setMessages((prev) => [...prev, assistantMsg]);
    speechService.speak(
      assistantMsg.audioText,
      aiRes.detectedLanguage,
      1.0,
      undefined,
      aiRes.customSpeechLang
    );
  };

  // ── Handle typed text submission ──────────────────────────────────────────
  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      sendMessage(textInput.trim());
      setTextInput('');
    }
  };

  // ── Handle microphone button ──────────────────────────────────────────────
  const handleMicClick = () => {
    if (isListening) {
      voiceDetectionService.stopListening();
      setIsListening(false);
      setInterimTranscript('');
      return;
    }

    setIsListening(true);
    setInterimTranscript('');
    speechService.stop();

    voiceDetectionService.startListening(
      (interim: string) => {
        setInterimTranscript(interim);
      },
      async (res: any) => {
        setIsListening(false);
        setInterimTranscript('');
        const transcript = res?.transcript || res;
        if (transcript && typeof transcript === 'string' && transcript.trim()) {
          await sendMessage(transcript.trim());
        }
      },
      () => {
        // No speech detected — show gentle prompt
        setIsListening(false);
        setInterimTranscript('');
        const noSpeech: Record<LanguageCode, string> = {
          ta: 'மன்னிக்கவும், உங்கள் குரல் கேட்கவில்லை. கீழே உள்ள மைக் பட்டனை அழுத்தி மீண்டும் பேசுங்கள்.',
          hi: 'माफ़ करें, आवाज़ नहीं सुनाई दी। कृपया नीचे माइक बटन दबाकर दोबारा बोलें।',
          te: 'క్షమించండి, మీ మాటలు వినలేదు. కింద ఉన్న మైక్ బటన్ నొక్కి మళ్ళీ మాట్లాడండి.',
          kn: 'ಕ್ಷಮಿಸಿ, ನಿಮ್ಮ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಕೆಳಗಿರುವ ಮೈಕ್ ಒತ್ತಿ ಮತ್ತೊಮ್ಮೆ ಮಾತನಾಡಿ.',
          mr: 'माफ करा, आवाज ऐकू आला नाही. खालील माईक दाबून पुन्हा बोला.',
          bn: 'দুঃখিত, আপনার কথা শোনা যায়নি। নিচের মাইক বোতাম টিপে আবার বলুন।',
          gu: 'માફ કરો, અવાજ ન સંભળાયો. નીચે માઈક દબાવીને ફરી બોલો.',
          ml: 'ക്ഷമിക്കണം, ശബ്ദം കേട്ടില്ല. താഴെയുള്ള മൈക്ക് അമർത്തി വീണ്ടും പറയൂ.',
          pa: 'ਮਾਫ਼ ਕਰਨਾ, ਆਵਾਜ਼ ਨਹੀਂ ਸੁਣੀ। ਹੇਠਾਂ ਮਾਈਕ ਦਬਾ ਕੇ ਦੁਬਾਰਾ ਬੋਲੋ।',
          od: 'ଦୁଃଖିତ, ଆପଣଙ୍କ ସ୍ୱର ଶୁଣି ହେଲା ନାହିଁ। ତଳେ ଥିବା ମାଇକ୍ ଦବାଇ ପୁଣି କୁହନ୍ତୁ।',
          as: "মাফ কৰিব, কথা শুনা নগ'ল। তলৰ মাইক টিপি পুনৰ কওক।",
          ur: 'معاف کریں، آواز نہیں آئی۔ نیچے مائیک کا بٹن دبا کر دوبارہ بولیں۔',
          hinglish: 'Maaf kijiye, awaaz nahi aayi. Neeche mic button dabakar dobara bolein.',
          en: 'Sorry, I could not hear your voice. Please tap the mic button and speak again.',
        };

        const hint = noSpeech[currentLanguage] || noSpeech.en;
        setMessages((prev) => [
          ...prev,
          { id: `msg-nsp-${Date.now()}`, sender: 'assistant', text: hint, audioText: hint, source: 'offline' },
        ]);
        speechService.speak(hint, currentLanguage, 1.0);
      },
      currentLanguage
    );
  };

  // ── Replay last response in its actual language ───────────────────────────
  const handleSayAgain = () => {
    const lastAssistant = [...messages].reverse().find((m) => m.sender === 'assistant');
    if (lastAssistant) {
      speechService.speak(
        lastAssistant.audioText,
        lastAssistant.detectedLanguage || currentLanguage,
        0.85,
        undefined,
        lastAssistant.customSpeechLang
      );
    }
  };

  const handleStopSpeaking = () => speechService.stop();

  return (
    <div className="max-w-3xl mx-auto w-full px-3 sm:px-6 py-3 sm:py-4 flex flex-col gap-3 sm:gap-4">

      {/* ── Top bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 hover:border-[#F5EFC6] text-xs text-[#F5EFC6] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          aria-label="Go back to Home"
          title="Back to Home"
        >
          <ArrowLeft size={15} className="stroke-[2.5]" />
          <span>Back</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* AI source badge */}
          <div className={`px-2 sm:px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border ${
            geminiService.isAvailable()
              ? 'bg-[#4D0E12]/30 border-[#A5BCD6]/40 text-[#F5EFC6]'
              : 'bg-[#36211C] border-[#A5BCD6]/20 text-[#D7CBBB]'
          }`}>
            <Sparkles size={10} className="text-[#A5BCD6]" />
            {geminiService.isAvailable() ? 'Gemini AI' : 'Offline'}
          </div>

          {/* New Chat button */}
          <button
            type="button"
            onClick={handleNewChat}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 text-[#F5EFC6] text-[11px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
            title="Start a fresh chat"
            aria-label="Start a fresh chat"
          >
            <RotateCcw size={13} className="text-[#A5BCD6]" />
            <span>New</span>
          </button>

          {/* Explain slowly */}
          <button
            type="button"
            onClick={() => setIsSlowModalOpen(true)}
            className="px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#4D0E12] hover:bg-[#7A1921] border border-[#A5BCD6]/40 text-[#F5EFC6] text-[11px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
            title="Explain step by step, slowly"
            aria-label="Explain slowly in simple steps"
          >
            <span role="img" aria-label="Tortoise">🐢</span>
            <span>{t.explainSlowlyBtn}</span>
          </button>
        </div>
      </div>

      {/* ── Message stream ── */}
      <div className="space-y-4 min-h-[200px]">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2 sm:gap-3 ${isUser ? 'flex-row-reverse' : ''} animate-in fade-in duration-300`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-lg text-[#F5EFC6] ${
                  isUser
                    ? 'bg-[#4D0E12] border border-[#F5EFC6]/20'
                    : 'bg-gradient-to-br from-[#4D0E12] to-[#7A1921] border border-[#A5BCD6]/30'
                }`}
              >
                {isUser ? <User className="w-4 h-4 sm:w-5 sm:h-5" /> : <Bot className="w-4 h-4 sm:w-5 sm:h-5" />}
              </div>

              {/* Bubble */}
              <div
                dir={msg.detectedLanguage === 'ur' ? 'rtl' : 'ltr'}
                className={`min-w-0 max-w-[84%] sm:max-w-xl p-3 sm:p-5 rounded-2xl sm:rounded-3xl border break-words ${
                  msg.detectedLanguage === 'ur' ? 'text-right' : 'text-left'
                } ${
                  isUser
                    ? 'bg-[#4A2E27] border-[#A5BCD6]/40 text-[#F5EFC6] rounded-tr-none shadow-lg'
                    : 'bg-[#36211C] border-[#A5BCD6]/25 text-[#F5EFC6] rounded-tl-none shadow-xl'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span className="text-xs font-bold text-[#A5BCD6] flex items-center gap-1">
                      {isUser ? '🗣️ You' : '🤖 AapThozhi'}
                    </span>
                    {msg.languageName && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border flex items-center gap-1 ${
                        isUser
                          ? 'bg-[#231815] text-[#F5EFC6] border-[#F5EFC6]/20'
                          : 'bg-[#4D0E12]/40 text-[#F5EFC6] border-[#A5BCD6]/30'
                      }`}>
                        <span>🌐</span>
                        <span>{msg.languageName}</span>
                      </span>
                    )}
                    {msg.source === 'gemini-api' && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#4D0E12]/40 text-[#F5EFC6] text-[9px] border border-[#A5BCD6]/30 font-bold">
                        Gemini AI
                      </span>
                    )}
                  </div>
                  {!isUser && (
                    <SpeakerButton
                      textToSpeak={msg.audioText}
                      langCode={msg.detectedLanguage || currentLanguage}
                      customSpeechLang={msg.customSpeechLang}
                      size="sm"
                    />
                  )}
                </div>

                {(() => {
                  const blocks = msg.text
                    .split(/\n{2,}/)
                    .map((b) => b.trim())
                    .filter(Boolean);
                  if (blocks.length > 1) {
                    return (
                      <div className="space-y-3 select-text">
                        {blocks.map((block, bIdx) => (
                          <div
                            key={bIdx}
                            className={
                              bIdx > 0
                                ? 'pt-2.5 border-t border-[#A5BCD6]/15 text-sm sm:text-[0.9375rem] leading-relaxed whitespace-pre-wrap'
                                : 'text-sm sm:text-[0.9375rem] leading-relaxed whitespace-pre-wrap'
                            }
                          >
                            {block}
                          </div>
                        ))}
                      </div>
                    );
                  }
                  return (
                    <p className="text-sm sm:text-[0.9375rem] leading-relaxed select-text m-0 whitespace-pre-wrap">
                      {msg.text}
                    </p>
                  );
                })()}

                {/* Scheme action CTAs (supports multiple matched schemes when user asks multiple questions!) */}
                {msg.showSchemeAction && (msg.matchedSchemes?.length || msg.schemeIdTarget) && (
                  <div className="mt-4 pt-3 border-t border-[#A5BCD6]/20 space-y-2">
                    {(msg.matchedSchemes || [{ id: msg.schemeIdTarget!, name: 'View Full Scheme Guide' }]).map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => onOpenScheme(sc.id)}
                        className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#4D0E12] to-[#7A1921] border border-[#F5EFC6]/20 text-[#F5EFC6] font-bold text-xs sm:text-sm flex items-center justify-between shadow-lg hover:brightness-110 transition-all cursor-pointer text-left gap-2"
                        aria-label={`View full scheme guide for ${sc.name}`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Sparkles size={15} className="text-[#A5BCD6] shrink-0" />
                          <span className="truncate">📋 {sc.name}</span>
                        </div>
                        <ChevronRight size={17} strokeWidth={3} className="shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Thinking indicator */}
        {isThinking && (
          <div className="flex items-start gap-3 animate-in fade-in duration-200">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#4D0E12] to-[#7A1921] border border-[#A5BCD6]/30 flex items-center justify-center shrink-0 shadow-lg text-[#F5EFC6]">
              <Bot size={22} />
            </div>
            <div className="px-5 py-4 rounded-3xl rounded-tl-none bg-[#36211C] border border-[#A5BCD6]/25 flex items-center gap-3">
              <Loader2 size={18} className="text-[#A5BCD6] animate-spin" />
              <span className="text-sm text-[#D7CBBB]">
                {THINKING_MESSAGES[currentLanguage] || THINKING_MESSAGES.en}
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Quick action bar: Say Again / Stop ── */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={handleSayAgain}
          disabled={isThinking}
          className="px-3 py-2 rounded-xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 text-[#F5EFC6] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
          aria-label="Repeat last answer"
          title="Hear the last answer again"
        >
          <RotateCcw size={14} className="text-[#A5BCD6]" />
          <span>🔁 Say again</span>
        </button>

        {isSpeaking && (
          <button
            type="button"
            onClick={handleStopSpeaking}
            className="px-3 py-2 rounded-xl bg-[#4D0E12] hover:bg-[#7A1921] border border-[#F5EFC6]/30 text-[#F5EFC6] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            aria-label="Stop speaking"
          >
            <StopCircle size={14} />
            <span>Stop</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsSlowModalOpen(true)}
          className="px-3 py-2 rounded-xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 text-[#F5EFC6] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          aria-label="Explain slowly in steps"
        >
          🐢 Explain slowly
        </button>
      </div>

      {/* ── Listening interim transcript ── */}
      {isListening && (
        <div className="px-4 py-3 rounded-2xl bg-[#4D0E12]/20 border-2 border-[#4D0E12] flex items-center gap-3 animate-pulse">
          <Mic size={20} className="text-[#F5EFC6] shrink-0" />
          <div>
            <p className="text-xs font-bold text-[#F5EFC6]">{LISTENING_LABELS[currentLanguage]}</p>
            {interimTranscript && (
              <p className="text-sm text-[#F5EFC6] mt-0.5">{interimTranscript}</p>
            )}
          </div>
        </div>
      )}

      {/* ── Main input bar: text + mic ── */}
      <form
        onSubmit={handleTextSubmit}
        className="p-2 sm:p-2.5 rounded-2xl bg-[#36211C] border-2 border-[#A5BCD6]/30 flex items-center gap-1.5 sm:gap-2 shadow-xl"
        aria-label="Ask a question by text or voice"
      >
        {/* Mic button */}
        <button
          type="button"
          onClick={handleMicClick}
          disabled={isThinking}
          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer border-2 ${
            isListening
              ? 'bg-[#4D0E12] border-[#F5EFC6] text-[#F5EFC6] ring-4 ring-[#4D0E12]/40 animate-pulse'
              : 'bg-[#231815] border-[#A5BCD6]/40 text-[#A5BCD6] hover:text-[#F5EFC6] hover:bg-[#4A2E27]'
          }`}
          aria-label={isListening ? 'Stop listening' : 'Start voice input'}
          title={isListening ? 'Tap to stop' : 'Tap and speak your question'}
        >
          {isListening ? <MicOff size={20} className="stroke-[2.5]" /> : <Mic size={20} className="stroke-[2.5]" />}
        </button>

        {/* Text input */}
        <input
          ref={textInputRef}
          type="text"
          dir={currentLanguage === 'ur' ? 'rtl' : 'ltr'}
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder={
            isListening
              ? (LISTENING_LABELS[currentLanguage] || '🎙️ Listening…')
              : (INPUT_PLACEHOLDERS[currentLanguage] || INPUT_PLACEHOLDERS.en)
          }
          disabled={isThinking || isListening}
          className={`flex-1 min-w-0 bg-transparent text-[#F5EFC6] text-base sm:text-sm placeholder:text-[#D7CBBB]/60 focus:outline-none px-1.5 sm:px-2 ${
            currentLanguage === 'ur' ? 'text-right' : 'text-left'
          }`}
          aria-label="Type your question"
          autoComplete="off"
        />

        {/* Send button */}
        <button
          type="submit"
          disabled={!textInput.trim() || isThinking}
          className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-r from-[#4D0E12] to-[#7A1921] border border-[#F5EFC6]/20 text-[#F5EFC6] flex items-center justify-center shrink-0 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#7A1921]"
          aria-label="Send message"
          title="Send"
        >
          {isThinking ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </button>
      </form>

      {/* ── Disclaimer ── */}
      <p className="text-center text-[10px] text-[#D7CBBB]/70 leading-relaxed">
        ⚠️ AapThozhi provides guidance only. Eligibility decisions are made by the relevant authority.
      </p>

      {/* Explain Slowly Modal */}
      <ExplainSlowlyModal
        isOpen={isSlowModalOpen}
        onClose={() => setIsSlowModalOpen(false)}
        title={currentScheme.title}
        steps={currentScheme.slowExplanationSteps}
        currentLanguage={currentLanguage}
      />
    </div>
  );
};
