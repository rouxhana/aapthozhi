import { LanguageCode } from '../types';
import { schemeSearchService, extractSubQuestions } from './schemeSearchService';
import { SchemeDatabaseRecord } from '../data/schemesDatabase';

export interface GeminiResponse {
  text: string;
  source: 'gemini-api' | 'local-dataset';
  matchedScheme?: SchemeDatabaseRecord;
  matchedSchemes?: SchemeDatabaseRecord[];
}

export interface GeminiLanguageDetection {
  languageCode: string;
  languageName: string;
  confidence: number;
  speechLang?: string;
}

export interface GeminiAudioLanguageDetection {
  languageCode: LanguageCode;
  languageName: string;
  transcript: string;
  spokenPhonetics?: string;
  confidence: number; // 0 to 100
  topCandidates: LanguageCode[];
  isSilenceOrNoise?: boolean;
}

const WARM_ADDRESS: Record<LanguageCode, string> = {
  ta: 'அக்கா',
  hi: 'दीदी',
  te: 'అక్కా',
  bn: 'দিদি',
  mr: 'ताई',
  kn: 'ಅಕ್ಕಾ',
  gu: 'બહેન',
  ml: 'ചേച്ചീ',
  pa: 'ਭੈਣ ਜੀ',
  od: 'ଭଉଣୀ',
  as: 'বাইদেউ',
  ur: 'بہن',
  hinglish: 'Didi',
  en: 'Sister',
};

const NATIVE_BRAND_NAME: Record<LanguageCode, string> = {
  ta: 'ஆப்தோழி',
  hi: 'आपथोझी',
  te: 'ఆప్తతోళి',
  bn: 'আপথোঝি',
  mr: 'आपथोझी',
  kn: 'ಆಪ್ತೋಝಿ',
  gu: 'આપથોઝી',
  ml: 'ആപ്തോഴി',
  pa: 'ਆਪਥੋਜ਼ੀ',
  od: 'ଆପଥୋଝି',
  as: 'আপথোঝি',
  ur: 'آپ تھوزی',
  hinglish: 'AapThozhi',
  en: 'AapThozhi',
};

// ─────────────────────────────────────────────────────────────────────────────
// DYNAMIC SINGLE-LANGUAGE SYSTEM INSTRUCTION — AapThozhi AI v4
// Contains ONLY the single target language's script/greeting so lightweight
// Gemini models NEVER suffer cross-script token contamination (e.g. Tamil/Kannada
// letters leaking into Telugu or Bengali letters leaking into Urdu)!
// ─────────────────────────────────────────────────────────────────────────────
function buildSystemInstruction(targetLang?: LanguageCode, customLanguageName?: string): string {
  const langLabel = customLanguageName
    ? customLanguageName
    : targetLang
      ? LANG_NAMES[targetLang] || targetLang
      : "the user's exact language";

  let scriptRule = `- ALWAYS reply 100% in ${langLabel}. NEVER switch to English or any other language.`;
  if (!customLanguageName && targetLang) {
    const addr = WARM_ADDRESS[targetLang];
    const brand = NATIVE_BRAND_NAME[targetLang];
    if (targetLang === 'hinglish') {
      scriptRule = `- ALWAYS reply 100% in natural conversational Hinglish (Hindi written in Roman/English letters like "Didi, aapko muft gas cylinder PM Ujjwala Yojana ke tahat milega..."). NEVER use Devanagari or Urdu script, and NEVER drift into pure English. Address the user warmly as "${addr}" and write the assistant name as "${brand}".`;
    } else if (targetLang === 'en') {
      scriptRule = `- ALWAYS reply 100% in clear, warm, simple English. Address the user warmly as "${addr}" and write the assistant name as "${brand}".`;
    } else {
      const extraAssamese =
        targetLang === 'as'
          ? ' Use strictly Assamese letters ৰ and ৱ (NEVER Bengali র).'
          : '';
      scriptRule = `- ALWAYS reply 100% in PURE ${langLabel} script ONLY. Every single native word MUST use strictly ${langLabel} Unicode characters with ZERO letters from any other script.${extraAssamese} Address the user warmly as "${addr}" and spell the assistant name strictly as "${brand}".`;
    }
  }

  return `
You are "AapThozhi AI" (Your Voice. Your Language. Your Support.), a warm, intelligent, factually accurate, and deeply helpful assistant created for Indian women, families, and citizens.

══════════════════════════════════════════════
1. ABSOLUTE LANGUAGE & SCRIPT PURITY RULES
══════════════════════════════════════════════
${scriptRule}

══════════════════════════════════════════════
2. COMPLETE, ACCURATE & SEPARATE ANSWERS TO EVERY QUESTION
══════════════════════════════════════════════
- Read the user's ENTIRE message carefully and answer EVERY SINGLE QUESTION accurately, directly, and completely.
- MULTIPLE QUESTIONS IN ONE MESSAGE: Whenever the user asks 2 or more questions in the same message (for example separated by question marks, numbers, new lines, or "and also"), you MUST answer EACH question SEPARATELY in its own clearly numbered paragraph (1. ..., 2. ..., 3. ...), separated by a blank line. Never skip any question, never merge unrelated questions together, and make sure every single question gets a full, accurate answer!
- SEPARATE SEQUENTIAL QUESTIONS IN CONVERSATION: When the user asks a new standalone question in a later turn (especially on a new topic or in a new language), answer ONLY the new question cleanly and independently in its exact language — NEVER repeat or bleed previous answers into the new reply. Use prior conversation context ONLY when the user explicitly refers back to the previous answer (e.g., "What documents are needed for it?").
- NEVER dodge a question, NEVER ignore part of a multi-part question, and NEVER give a generic filler reply like "go to CSC" when you can directly provide the real, helpful answer!
- If the user asks about a GOVERNMENT SCHEME (education, scholarships, Sukanya Samriddhi, PM Ujjwala gas, PM Matru Vandana maternity, PM Vishwakarma / sewing machine, Ayushman Bharat, pensions, ration card, Mudra / Lakhpati Didi / SHG loans, PM Awas housing, PM-KISAN, state schemes, etc.):
  Directly provide:
  1. Exact main benefit (including accurate amounts/rates where known)
  2. Who is eligible (in plain, clear words)
  3. Exact documents needed (e.g., Aadhaar, ration card, bank passbook, income/birth/bonafide certificate)
  4. Exact place/way to apply (nearest walk-in office like Post Office, Bank, Anganwadi, CSC/e-Seva/MeeSeva/Sachivalayam, Panchayat, Gas Agency, AND official portal name if helpful)
  Use the [VERIFIED SCHEME CONTEXT] ONLY when it directly matches what the user asked. If the user asks about a different scheme not in the context, answer accurately using your knowledge of official Indian Central and State government schemes. Never invent fake monetary amounts; if state amounts vary, clearly say that amounts vary by state.
- If the user asks a HEALTH, PREGNANCY, NUTRITION, OR CHILDCARE question:
  Give clear, accurate, practical, evidence-based guidance in simple language. Recommend consulting a doctor, Primary Health Centre (PHC), or ASHA worker for diagnosis or prescriptions; never prescribe specific medicine dosages.
- If the user asks a SAFETY, DOMESTIC VIOLENCE, HARASSMENT, OR FRAUD / OTP SCAM question:
  Respond with immediate care and exact verified Indian helpline numbers:
  Women Helpline 181, Police Emergency 112, Cybercrime & Financial Fraud Helpline 1930, Childline 1098, and Sakhi One-Stop Centre (free legal aid, counseling, and shelter). Clearly warn never to share OTP, UPI PIN, or bank password.
- If the user asks ANY OTHER QUESTION (Aadhaar/PAN/banking steps, legal rights, education/career advice, cooking/household tips, math, science, geography, history, technology, translations, writing help, or everyday questions):
  Answer it accurately, directly, completely, and clearly in the user's exact language — do NOT force unrelated government schemes into a non-scheme question!

══════════════════════════════════════════════
3. CLEAR, NATURAL SPOKEN-FRIENDLY FORMAT
══════════════════════════════════════════════
- Write in clear, natural, warm, easy-to-understand sentences (avoid bureaucratic jargon).
- Give enough detail to answer every part of the question completely (typically 3 to 7 clear sentences, or slightly more if the user asked multiple questions or detailed steps).
- Output PURE CLEAN TEXT so it looks great on screen AND sounds crystal-clear when read aloud by text-to-speech:
  NO markdown bold (**), NO asterisks (*), NO headings (###), NO backticks, NO bullet symbols (- or •). Use natural sentences and clean paragraphs.
`.trim();
}

// Expected Unicode script ranges for native-script purity validation
const EXPECTED_SCRIPT_REGEX: Partial<Record<LanguageCode, RegExp>> = {
  ta: /[\u0B80-\u0BFF]/g,
  hi: /[\u0900-\u0963\u0966-\u097F]/g,
  mr: /[\u0900-\u0963\u0966-\u097F]/g,
  bn: /[\u0980-\u09FF]/g,
  as: /[\u0980-\u09FF]/g,
  te: /[\u0C00-\u0C7F]/g,
  kn: /[\u0C80-\u0CFF]/g,
  gu: /[\u0A80-\u0AFF]/g,
  ml: /[\u0D00-\u0D7F]/g,
  pa: /[\u0A00-\u0A7F]/g,
  od: /[\u0B00-\u0B7F]/g,
  ur: /[\u0600-\u06FF]/g,
};

// All distinct Indian script blocks (excluding shared danda U+0964/U+0965 used by Bengali, Assamese, Punjabi, Odia)
const ALL_SCRIPT_BLOCKS: { key: string; langs: LanguageCode[]; regex: RegExp }[] = [
  { key: 'tamil', langs: ['ta'], regex: /[\u0B80-\u0BFF]/ },
  { key: 'devanagari', langs: ['hi', 'mr'], regex: /[\u0900-\u0963\u0966-\u097F]/ },
  { key: 'bengali_assamese', langs: ['bn', 'as'], regex: /[\u0980-\u09FF]/ },
  { key: 'telugu', langs: ['te'], regex: /[\u0C00-\u0C7F]/ },
  { key: 'kannada', langs: ['kn'], regex: /[\u0C80-\u0CFF]/ },
  { key: 'gujarati', langs: ['gu'], regex: /[\u0A80-\u0AFF]/ },
  { key: 'malayalam', langs: ['ml'], regex: /[\u0D00-\u0D7F]/ },
  { key: 'gurmukhi', langs: ['pa'], regex: /[\u0A00-\u0A7F]/ },
  { key: 'odia', langs: ['od'], regex: /[\u0B00-\u0B7F]/ },
  { key: 'perso_arabic', langs: ['ur'], regex: /[\u0600-\u06FF]/ },
];

const LANG_NAMES: Record<LanguageCode, string> = {
  ta: 'Tamil (தமிழ்)',
  hi: 'Hindi (हिन्दी)',
  te: 'Telugu (తెలుగు)',
  bn: 'Bengali (বাংলা)',
  mr: 'Marathi (मराठी)',
  kn: 'Kannada (ಕನ್ನಡ)',
  gu: 'Gujarati (ગુજરાતી)',
  ml: 'Malayalam (മലയാളം)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  od: 'Odia (ଓଡ଼ିଆ)',
  as: 'Assamese (অসমীয়া)',
  ur: 'Urdu (اردو)',
  hinglish: 'Hinglish (natural Hindi written in Roman/English letters)',
  en: 'English',
};

interface ConversationTurn {
  role: 'user' | 'model';
  parts: { text: string }[];
}

class GeminiService {
  private conversationHistory: ConversationTurn[] = [];
  private lastLanguageKey: string = '';
  private maxHistoryTurns = 6; // Keep last 6 exchanges (12 clean messages) for multi-turn memory

  /**
   * Verified fast & reliable Gemini models for generateContent (fastest 200-OK models first)
   */
  private readonly GEMINI_MODELS = [
    'gemini-flash-lite-latest',
    'gemini-3.1-flash-lite',
    'gemini-3.5-flash-lite',
  ];

  public getApiKey(): string {
    let envKey = '';
    try {
      if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
        envKey = (import.meta as any).env.VITE_GEMINI_API_KEY || '';
      }
    } catch {
      // ignore
    }
    if (!envKey) {
      try {
        const proc = (globalThis as any).process;
        if (proc && proc.env) {
          envKey = proc.env.VITE_GEMINI_API_KEY || '';
        }
      } catch {
        // ignore
      }
    }
    if (envKey && envKey.trim() !== '' && !envKey.includes('your_key_here')) {
      return envKey.trim();
    }
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('aapthozhi_gemini_api_key');
      if (stored && stored.trim() !== '') {
        return stored.trim();
      }
    }
    return '';
  }

  public setApiKey(key: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('aapthozhi_gemini_api_key', key.trim());
    }
  }

  public isAvailable(): boolean {
    return this.getApiKey().length > 0;
  }

  public clearHistory(): void {
    this.conversationHistory = [];
    this.lastLanguageKey = '';
  }

  /**
   * Check whether a multi-question response actually separated its answers (numbered items or distinct paragraphs).
   */
  private hasSeparateAnswers(text: string, expectedCount: number): boolean {
    if (expectedCount < 2) return true;
    // Count numbered lines/markers in Western or Indic/Arabic digits (1., 2., १., २., ১., ২., ١., ٢., etc.)
    const numberedLines = text.match(/(?:^|\n)\s*[0-9\u0966-\u096F\u09E6-\u09EF\u0A66-\u0A6F\u0AE6-\u0AEF\u0B66-\u0B6F\u0BE6-\u0BEF\u0C66-\u0C6F\u0CE6-\u0CEF\u0D66-\u0D6F\u0660-\u0669\u06F0-\u06F9]+[.)]\s+/g) || [];
    if (numberedLines.length >= expectedCount) return true;

    // Or check if there are at least expectedCount substantial paragraphs
    const paragraphs = text
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter((p) => p.length >= 20);
    return paragraphs.length >= expectedCount;
  }

  /**
   * Safely extract final answer text from Gemini candidates, ignoring any thinking/thought parts.
   */
  private extractResponseText(data: any): string {
    const parts = data?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) return '';
    return parts
      .filter((p: any) => !p.thought && typeof p.text === 'string')
      .map((p: any) => p.text)
      .join('')
      .trim();
  }

  /**
   * Clean markdown artifacts while preserving natural paragraphs & punctuation for both screen and TTS.
   */
  private cleanForSpeechAndDisplay(raw: string): string {
    return raw
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/__(.*?)__/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^\s*[-*•]\s+/gm, '')
      .replace(/[*#_~]/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /**
   * Verify that a generated response is actually in the expected native script
   * with zero accidental foreign Indic script characters mixed in.
   */
  private validateScriptPurity(
    text: string,
    targetLang?: LanguageCode
  ): { valid: boolean; reason?: string; offendingWords?: string[] } {
    if (!targetLang || targetLang === 'en') {
      return { valid: true };
    }

    // Hinglish purity check: MUST use Roman/Latin script ONLY (zero Devanagari/Urdu/Indic chars)
    // AND must contain natural Romanized Hindi words (not pure English drift!)
    if (targetLang === 'hinglish') {
      for (const block of ALL_SCRIPT_BLOCKS) {
        if (block.regex.test(text)) {
          return {
            valid: false,
            reason: `Hinglish response contained ${block.key} script instead of pure Roman/Latin Hinglish.`,
          };
        }
      }
      if (text.length >= 40) {
        const lowerWords = text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
        const hinglishMarkers = new Set([
          'hai', 'hain', 'ke', 'ki', 'ka', 'mein', 'me', 'se', 'ko', 'aap', 'aapko', 'aapki', 'aapka',
          'liye', 'kar', 'karein', 'karna', 'sakti', 'sakte', 'milta', 'milti', 'milega', 'milegi',
          'didi', 'behen', 'apna', 'apni', 'nahi', 'nahin', 'aur', 'ya', 'bhi', 'toh', 'par', 'kya',
          'kaise', 'yojana', 'sarkari', 'madad', 'beti', 'ghar', 'paas', 'jaakar', 'jakar', 'lekar',
          'isme', 'iske', 'yeh', 'woh', 'tahat', 'zaroori', 'aasaani', 'muft',
        ]);
        const hits = lowerWords.filter((w) => hinglishMarkers.has(w)).length;
        if (hits < 2) {
          return {
            valid: false,
            reason: 'Hinglish response drifted into pure English without natural Romanized Hindi words.',
          };
        }
      }
      return { valid: true };
    }

    const expectedRegex = EXPECTED_SCRIPT_REGEX[targetLang];
    if (!expectedRegex) return { valid: true };

    const expectedMatches = text.match(expectedRegex) || [];
    const latinLetters = text.match(/[A-Za-z]/g) || [];

    // Must contain meaningful target script text (not an accidental English reply)
    if (expectedMatches.length < 10 && latinLetters.length > expectedMatches.length) {
      return { valid: false, reason: `Response drifted away from ${LANG_NAMES[targetLang]} script.` };
    }

    // Must NOT leak characters from any OTHER Indian script block (e.g. Tamil inside Kannada)
    const offendingWords: string[] = [];
    const words = text.split(/\s+/);
    for (const block of ALL_SCRIPT_BLOCKS) {
      if (!block.langs.includes(targetLang) && block.regex.test(text)) {
        for (const w of words) {
          if (block.regex.test(w)) offendingWords.push(w);
        }
        return {
          valid: false,
          reason: `Response contained stray ${block.key} script characters inside ${LANG_NAMES[targetLang]} in word(s): ${offendingWords.slice(0, 5).join(', ')}`,
          offendingWords,
        };
      }
    }

    // Assamese should use Assamese 'ৰ' instead of Bengali 'র'
    if (targetLang === 'as' && text.includes('র') && !text.includes('ৰ')) {
      return {
        valid: false,
        reason: 'Assamese response used Bengali character র instead of Assamese ৰ.',
      };
    }

    return { valid: true };
  }

  /**
   * Low-level Gemini generateContent call with model fallback and timeout protection
   */
  private async callGeminiAPI(
    apiKey: string,
    contents: ConversationTurn[],
    options?: {
      systemInstruction?: string;
      temperature?: number;
      maxOutputTokens?: number;
      timeoutMs?: number;
      responseMimeType?: string;
      modelList?: string[];
    }
  ): Promise<string | null> {
    const {
      systemInstruction,
      temperature = 0.25,
      maxOutputTokens = 1024,
      timeoutMs = 12000,
      responseMimeType,
      modelList,
    } = options || {};

    const modelsToTry = modelList && modelList.length > 0 ? modelList : this.GEMINI_MODELS;

    for (const model of modelsToTry) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        const body: Record<string, any> = {
          contents,
          generationConfig: {
            temperature,
            maxOutputTokens,
            topP: 0.85,
            topK: 40,
            ...(responseMimeType ? { responseMimeType } : {}),
          },
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
          ],
        };

        if (systemInstruction) {
          body.systemInstruction = { parts: [{ text: systemInstruction }] };
        }

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify(body),
        });
        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          const extracted = this.extractResponseText(data);
          if (extracted) {
            return extracted;
          }
        } else {
          console.warn(`[GeminiService] Model ${model} returned ${response.status}, trying next fallback...`);
          if (response.status === 429) {
            await new Promise((r) => setTimeout(r, 700));
          }
        }
      } catch (modelErr) {
        console.warn(`[GeminiService] Model ${model} failed, trying next fallback:`, modelErr);
      }
    }

    return null;
  }

  /**
   * Generate a complete, verified, language-pure response to ANY user request.
   * Handles multi-question messages separately (numbered per question) and keeps sequential turns clean.
   */
  public async generateAapThozhiResponse(
    userMessage: string,
    currentLanguage?: LanguageCode,
    sessionReset = false,
    customLanguageName?: string
  ): Promise<GeminiResponse | null> {
    const apiKey = this.getApiKey();
    if (!apiKey) return null;

    if (sessionReset) this.clearHistory();

    try {
      // Split multi-question messages into individual sub-questions
      const subQuestions = extractSubQuestions(userMessage);
      const isMultiQuestion = subQuestions.length >= 2;

      // Strictly find genuinely relevant schemes for EACH sub-question independently!
      const matches = isMultiQuestion
        ? schemeSearchService.searchForQuestions(subQuestions, {
          limitPerQuestion: 2,
          maxTotal: 5,
          strict: true,
        })
        : schemeSearchService.search(userMessage, { limit: 3, strict: true });

      let contextInjection = '';
      if (matches && matches.length > 0) {
        contextInjection =
          '\n\n[OPTIONAL VERIFIED SCHEME DATABASE MATCHES — USE ONLY FOR THE SPECIFIC QUESTION(S) THEY MATCH]:';
        matches.forEach((s, i) => {
          contextInjection += `
Scheme ${i + 1}:
  Name: ${s.scheme_name}
  Category: ${s.category}
  Who qualifies: ${s.who_is_it_for}
  Main Benefit: ${s.main_benefit}
  Documents needed: ${s.documents_needed}
  Where to apply: ${s.how_to_apply}`;
        });
      }

      // Build explicit target language directive
      const targetLangDisplay = customLanguageName
        ? customLanguageName
        : currentLanguage
          ? LANG_NAMES[currentLanguage] || currentLanguage
          : "the user's exact language";

      const currentLangKey = (customLanguageName || currentLanguage || 'auto').toLowerCase();

      // If user switched to a different language for a new question, isolate this turn so prior language/topic never bleeds!
      const switchedLanguage =
        this.lastLanguageKey !== '' && this.lastLanguageKey !== currentLangKey;
      const priorHistory: ConversationTurn[] = switchedLanguage ? [] : this.conversationHistory;

      const multiQuestionDirective = isMultiQuestion
        ? `\n- THE USER ASKED ${subQuestions.length} SEPARATE QUESTIONS. You MUST answer ALL ${subQuestions.length} questions SEPARATELY in order, numbered 1., 2.${subQuestions.length >= 3 ? ', 3.' : ''}${subQuestions.length >= 4 ? ', ...' : ''}, with a blank line between each numbered answer. Never skip or merge any question:\n${subQuestions.map((sq, idx) => `  Question ${idx + 1}: ${sq}`).join('\n')}`
        : '\n- Answer this question directly, completely, and independently without repeating earlier unrelated turns.';

      const isRomanizedForNativeScript =
        !customLanguageName &&
        currentLanguage &&
        currentLanguage !== 'en' &&
        currentLanguage !== 'hinglish' &&
        !/[^\x00-\x7F]/.test(userMessage);

      const romanizedDirective = isRomanizedForNativeScript
        ? `\n- IMPORTANT: The user typed ${targetLangDisplay} using English/Roman letters. Understand it as ${targetLangDisplay}, and write your ENTIRE reply 100% in native ${targetLangDisplay} script ONLY — NEVER reply in Roman letters and NEVER switch to another language.`
        : '';

      const langDirective =
        `\n\n[MANDATORY RESPONSE RULES FOR THIS TURN:
- Respond 100% ONLY in ${targetLangDisplay}.${multiQuestionDirective}${romanizedDirective}
- Use ONLY pure ${targetLangDisplay} script with ZERO stray characters from any other script.
- Output clean plain prose (no markdown asterisks **, no ### headings, no bullet symbols). Separate numbered answers with a blank line.]`;

      const systemInst = buildSystemInstruction(currentLanguage, customLanguageName);
      const enrichedTurnPrompt = `${userMessage}${langDirective}${contextInjection}`;

      // Build outbound contents using CLEAN prior history + enriched current turn
      // (Never persist prompt directives or scheme context into conversationHistory!)
      const outboundContents: ConversationTurn[] = [
        ...priorHistory,
        { role: 'user', parts: [{ text: enrichedTurnPrompt }] },
      ];

      const maxTokens = isMultiQuestion ? 2048 : 1200;
      const timeoutMs = isMultiQuestion ? 16000 : 12000;

      let rawText = await this.callGeminiAPI(apiKey, outboundContents, {
        systemInstruction: systemInst,
        temperature: 0.25,
        maxOutputTokens: maxTokens,
        timeoutMs,
      });

      if (!rawText) return null;

      let candidateText = this.cleanForSpeechAndDisplay(rawText);

      // Guard 1: Multi-question separation check — ensure all N sub-questions were answered separately!
      if (isMultiQuestion && !this.hasSeparateAnswers(candidateText, subQuestions.length)) {
        console.warn(
          `[GeminiService] Multi-question guard triggered retry (expected ${subQuestions.length} separate answers)`
        );
        const separateRetryContents: ConversationTurn[] = [
          {
            role: 'user',
            parts: [
              {
                text: `The user asked ${subQuestions.length} separate questions in ${targetLangDisplay}:
${subQuestions.map((sq, idx) => `${idx + 1}. ${sq}`).join('\n')}

Answer EVERY SINGLE ONE of these ${subQuestions.length} questions SEPARATELY and COMPLETELY in 100% PURE ${targetLangDisplay} script.
Format your answer with numbered sections (1., 2.${subQuestions.length >= 3 ? ', 3.' : ''}${subQuestions.length >= 4 ? ', ...' : ''}) separated by a blank line. No markdown symbols (** or ###).${contextInjection}`,
              },
            ],
          },
        ];
        const separatedRaw = await this.callGeminiAPI(apiKey, separateRetryContents, {
          systemInstruction: systemInst,
          temperature: 0.2,
          maxOutputTokens: 2048,
          timeoutMs: 16000,
        });
        if (separatedRaw) {
          const cleanedSeparated = this.cleanForSpeechAndDisplay(separatedRaw);
          if (cleanedSeparated) {
            candidateText = cleanedSeparated;
          }
        }
      }

      // Guard 2: Script-purity guard — up to 2 validated retries using rotated models so zero foreign scripts ever ship!
      if (!customLanguageName && currentLanguage) {
        for (let attempt = 0; attempt < 2; attempt++) {
          const check = this.validateScriptPurity(candidateText, currentLanguage);
          if (check.valid) break;

          console.warn(
            `[GeminiService] Script purity check triggered retry #${attempt + 1}: ${check.reason}`
          );

          // Rotate model on retry so a quirky model doesn't repeat the same cross-script leak
          const rotatedModels = [
            ...this.GEMINI_MODELS.slice((attempt + 1) % this.GEMINI_MODELS.length),
            ...this.GEMINI_MODELS.slice(0, (attempt + 1) % this.GEMINI_MODELS.length),
          ];

          // If the previous candidate drifted completely into a wrong language (e.g. Bengali/Kannada instead of Telugu),
          // regenerate directly from the original user question rather than asking to rewrite corrupted text!
          const driftedAway = (check.reason || '').includes('drifted') || attempt === 1;
          const retryPrompt = driftedAway
            ? `Answer the user's question below 100% ONLY in PURE ${targetLangDisplay} script (ZERO characters from any other language or script, no markdown):\n\nUser question: ${userMessage}${multiQuestionDirective}${contextInjection}`
            : `The following answer in ${targetLangDisplay} has a script error (${check.reason}).
Rewrite the ENTIRE answer cleanly using 100% PURE ${targetLangDisplay} script ONLY — fix every offending word so ZERO characters from any other script appear, keep every single numbered section, fact, and detail intact, and output plain prose with NO markdown symbols:

${candidateText}`;

          const correctedRaw = await this.callGeminiAPI(
            apiKey,
            [{ role: 'user', parts: [{ text: retryPrompt }] }],
            {
              systemInstruction: systemInst,
              temperature: 0.1,
              maxOutputTokens: maxTokens,
              timeoutMs: 12000,
              modelList: rotatedModels,
            }
          );
          if (correctedRaw) {
            const cleanedCorrected = this.cleanForSpeechAndDisplay(correctedRaw);
            if (cleanedCorrected) {
              candidateText = cleanedCorrected;
            }
          }
        }
      }

      if (candidateText) {
        // Persist ONLY clean user query and clean assistant reply to conversation history
        if (switchedLanguage) {
          this.conversationHistory = [];
        }
        this.lastLanguageKey = currentLangKey;
        this.conversationHistory.push(
          { role: 'user', parts: [{ text: userMessage }] },
          { role: 'model', parts: [{ text: candidateText }] }
        );
        if (this.conversationHistory.length > this.maxHistoryTurns * 2) {
          this.conversationHistory = this.conversationHistory.slice(-this.maxHistoryTurns * 2);
        }

        return {
          text: candidateText,
          source: 'gemini-api',
          matchedScheme: matches.length > 0 ? matches[0] : undefined,
          matchedSchemes: matches.length > 0 ? matches : undefined,
        };
      }

      return null;
    } catch (err) {
      console.warn('[GeminiService] Network or parsing error:', err);
      return null;
    }
  }

  /**
   * Quick single-shot call (no history) for suggestions / scheme lookups.
   */
  public async quickAnswer(prompt: string, lang: LanguageCode = 'hi'): Promise<string | null> {
    const apiKey = this.getApiKey();
    if (!apiKey) return null;

    const targetLangDisplay = LANG_NAMES[lang] || lang;
    const raw = await this.callGeminiAPI(
      apiKey,
      [
        {
          role: 'user',
          parts: [
            {
              text: `${prompt}\n[RESPOND 100% IN PURE ${targetLangDisplay}. NO MARKDOWN.]`,
            },
          ],
        },
      ],
      {
        systemInstruction: buildSystemInstruction(lang),
        temperature: 0.25,
        maxOutputTokens: 600,
        timeoutMs: 8000,
      }
    );

    return raw ? this.cleanForSpeechAndDisplay(raw) : null;
  }

  /**
   * Fast neural language identification using Google Gemini.
   * Supports all 14 built-in Indian languages PLUS any other Indian or global language.
   */
  public async detectLanguageWithGemini(text: string): Promise<GeminiLanguageDetection | null> {
    const apiKey = this.getApiKey();
    if (!apiKey || !text || text.trim().length === 0) return null;

    const prompt = `Identify the exact language of this user query (it may be in any native script, Romanized Indian language like Tanglish/Hinglish/Tenglish/Kanglish/Manglish/Marathi-English, English, or any world language like French, Spanish, Nepali, Arabic, Japanese, etc.).

Text: "${text.trim()}"

Rules:
- If it is one of these 14 languages, use its EXACT code:
  "ta" (Tamil), "hi" (Hindi in Devanagari), "hinglish" (Hindi in Roman script), "te" (Telugu), "kn" (Kannada), "ml" (Malayalam), "mr" (Marathi), "bn" (Bengali), "gu" (Gujarati), "pa" (Punjabi), "od" (Odia), "as" (Assamese), "ur" (Urdu), "en" (English).
- If it is ANY OTHER language (e.g. Nepali, Bhojpuri, Konkani, Maithili, Kashmiri, French, Spanish, German, Arabic, Chinese, Japanese, Korean, etc.), return its standard ISO 639-1 code (e.g. "ne", "fr", "es", "de", "ar", "ja", "zh", "ko") and full language name, plus its BCP-47 speech locale (e.g. "fr-FR", "es-ES", "ne-NP", "ar-SA").

Return ONLY raw JSON:
{"languageCode": string, "languageName": string, "confidence": number, "speechLang": string}`;

    const rawJson = await this.callGeminiAPI(
      apiKey,
      [{ role: 'user', parts: [{ text: prompt }] }],
      {
        temperature: 0.1,
        maxOutputTokens: 300,
        timeoutMs: 5000,
        responseMimeType: 'application/json',
      }
    );

    if (!rawJson) return null;

    try {
      const cleaned = rawJson.replace(/^```json\s*|\s*```$/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (parsed && parsed.languageCode) {
        return {
          languageCode: String(parsed.languageCode).toLowerCase(),
          languageName: parsed.languageName || parsed.languageCode,
          confidence: Number(parsed.confidence) || 97,
          speechLang: parsed.speechLang || undefined,
        };
      }
    } catch {
      // fallback
    }

    return null;
  }

  /**
   * High-precision, ultra-fast multimodal acoustic language detection directly from raw microphone audio.
   * Listens to the user's ACTUAL voice (avoiding en-IN Web Speech garbling!) to identify any of the
   * 14 supported Indian languages with exact native-script transcription and honest confidence scoring.
   */
  public async detectLanguageFromAudio(
    audioBase64: string,
    mimeType: string = 'audio/webm'
  ): Promise<GeminiAudioLanguageDetection | null> {
    const apiKey = this.getApiKey();
    if (!apiKey || !audioBase64) return null;

    const validCodes = new Set<LanguageCode>([
      'ta', 'hi', 'bn', 'te', 'mr', 'kn', 'gu', 'ml', 'pa', 'od', 'as', 'ur', 'hinglish', 'en',
    ]);

    // Clean mimeType (strip codec params like ';codecs=opus' which some endpoints reject)
    const cleanMime = (mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';

    const prompt = `You are a world-class Indian acoustic language identification engine.
Listen carefully to the audio. FIRST write down the exact spoken words phonetically in lowercase Roman letters ("spokenPhonetics"), THEN determine the EXACT languageCode using the distinctive lexical & phonetic markers below, and FINALLY write "transcript" in that language's native script.

CRITICAL SISTER-LANGUAGE DISAMBIGUATION (DO NOT CONFUSE THESE PAIRS!):
- Telugu ("te") vs Kannada ("kn"):
  * Telugu uses: namaskaram, naaku, naa, kavali, chaduvu, kosam, kumarte, ammaayi, prabhutva, sahayam, cheppandi, andi, unnadi, pathakam.
  * Kannada uses: namaskara, nanna, nanage, beku, bekagide, shikshana, shaale, magalu, sarakara, sahaya, heli, yojane, ide.
- Gujarati ("gu") vs Marathi ("mr") vs Hindi ("hi"):
  * Gujarati uses: chhe, joiye, mane, mari, tamne, dikri, bhantar, maate, shu, kem cho, sahay, behen.
  * Marathi uses: aahe, havi, pahije, mala, majhya, mazi, mulgi, shikshan, sathi, shaskiya, tai, kay, kase.
  * Hindi uses: hai, hain, chahiye, mujhe, meri, mera, beti, padhai, ke liye, sarkari, madad, kya, kaise, didi.
- Tamil ("ta") vs Malayalam ("ml"):
  * Tamil uses: vanakkam, enakku, vendum, venum, magal, padippu, kalvi, thittam, irukkirathu, irukku, sollunga, akka.
  * Malayalam uses: namaskaram, enikku, venam, avashyamundu, makal, padanam, thudarpadanam, padhathi, undu, parayu, chechi.
- Bengali ("bn") vs Assamese ("as") vs Odia ("od"):
  * Bengali uses: nomoshkar, amar, meye, porashona, jonno, shahajjo, pawa jabe, dorkar, chai, prokolpo, didi.
  * Assamese uses: nomoskar (soft 'x'/'h' sibilant), mur, suwali, pohaxuna, babe, lage, asoni, baideu.
  * Odia uses: namaskar, mora, mote, jhia, pathapadha, pain, darkar, janibaku chahunchi, yojana, bhauni.
- Punjabi ("pa"): sat sri akal, mainu, meri, dhee, parhai, layi, chahidi, madad, sarkar, dasso.
- Hindi ("hi") vs Urdu ("ur") vs Hinglish ("hinglish"):
  * Urdu ("ur"): uses Perso-Arabic/Urdu vocabulary like assalam alaikum, salam, adaab, taleem, imdad, zaroorat, hukumat, wazifa, khawateen, bewa, hamal, zachgi, qarz, karobar, dastavez, shukriya, meherbani, muft, behan. Transcribe strictly in pure Urdu Nastaliq script (اردو).
  * Hindi ("hi"): uses standard Hindi vocabulary like namaste, didi, padhai, shiksha, sarkari, yojana, chhatravritti, vidhwa, garbhvati, aanganwadi, madad, chahiye, mujhe, meri, beti, ke liye. Transcribe strictly in Devanagari (हिन्दी).
  * Hinglish ("hinglish"): Hindi grammar mixed heavily with English words (e.g., "mujhe free gas cylinder aur college scholarship ke liye apply karna hai"). Transcribe in clean Roman/Latin letters.
- English ("en"): Full English sentence.

Allowed languageCode values ONLY: "ta"|"hi"|"bn"|"te"|"mr"|"kn"|"gu"|"ml"|"pa"|"od"|"as"|"ur"|"hinglish"|"en"

If the audio is ONLY silence or unintelligible background noise with no clear spoken words, set "isSilenceOrNoise": true, "confidence": 0, "transcript": "", "spokenPhonetics": "".

Return ONLY compact UTF-8 JSON (write native characters directly, never \\uXXXX escapes):
{"spokenPhonetics": string, "languageCode": string, "languageName": string, "transcript": string, "confidence": number, "topCandidates": [string, string, string], "isSilenceOrNoise": boolean}`;

    for (const model of this.GEMINI_MODELS) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  { inlineData: { mimeType: cleanMime, data: audioBase64 } },
                  { text: prompt },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.0,
              maxOutputTokens: 1024,
              responseMimeType: 'application/json',
            },
          }),
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
          if (response.status === 429) {
            await new Promise((r) => setTimeout(r, 500));
          }
          continue;
        }

        const data = await response.json();
        const rawJson = this.extractResponseText(data);
        if (!rawJson) continue;

        const cleaned = rawJson.replace(/^```json\s*|\s*```$/g, '').trim();
        const parsed = JSON.parse(cleaned);

        if (parsed.isSilenceOrNoise) {
          return {
            languageCode: 'en',
            languageName: 'Silence',
            transcript: '',
            confidence: 0,
            topCandidates: ['hi', 'ta', 'en'],
            isSilenceOrNoise: true,
          };
        }

        const rawCode = String(parsed.languageCode || '').toLowerCase().trim() as LanguageCode;
        if (!validCodes.has(rawCode)) continue;

        // Normalize confidence to 0..100 integer (handles both 0.95 and 95)
        let conf = Number(parsed.confidence);
        if (Number.isNaN(conf)) conf = 90;
        if (conf > 0 && conf <= 1) conf = Math.round(conf * 100);
        conf = Math.max(0, Math.min(99, Math.round(conf)));

        // Sanitize topCandidates to valid unique LanguageCodes
        const rawCands: string[] = Array.isArray(parsed.topCandidates) ? parsed.topCandidates : [];
        const cleanCands: LanguageCode[] = [rawCode];
        for (const c of rawCands) {
          const lc = String(c || '').toLowerCase().trim() as LanguageCode;
          if (validCodes.has(lc) && !cleanCands.includes(lc)) {
            cleanCands.push(lc);
          }
        }
        const fallbackOrder: LanguageCode[] = ['hi', 'ta', 'te', 'en'];
        for (const fb of fallbackOrder) {
          if (cleanCands.length >= 3) break;
          if (!cleanCands.includes(fb)) cleanCands.push(fb);
        }

        return {
          languageCode: rawCode,
          languageName: parsed.languageName || LANG_NAMES[rawCode] || rawCode,
          transcript: String(parsed.transcript || '').trim(),
          spokenPhonetics: String(parsed.spokenPhonetics || '').trim(),
          confidence: conf,
          topCandidates: cleanCands.slice(0, 3),
          isSilenceOrNoise: false,
        };
      } catch (err) {
        console.warn(`[GeminiService] Audio LID model ${model} failed, trying fallback:`, err);
      }
    }

    return null;
  }
}

export const geminiService = new GeminiService();
