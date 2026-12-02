import { LanguageCode } from '../types';
import { geminiService } from './geminiService';

export interface DetectionResult {
  detectedLang: LanguageCode;
  confidence: number; // 0 to 100
  transcript: string;
  isRealMicrophone: boolean;
  scriptName: string;
  /** Top 3 acoustic/classifier language candidates (ordered most likely first) for low-confidence recovery */
  topCandidates?: LanguageCode[];
  /** Optional custom language name when user speaks/types a language outside the 14 built-in UI languages (e.g. Nepali, Bhojpuri, French, Spanish, Arabic) */
  customLanguageName?: string;
  /** Optional BCP-47 speech code (e.g. 'fr-FR', 'ne-NP', 'es-ES') for TTS */
  customSpeechLang?: string;
}

export const SCRIPT_NAMES: Record<LanguageCode, string> = {
  ta: 'Tamil (தமிழ்)',
  hi: 'Hindi (हिन्दी)',
  bn: 'Bengali (বাংলা)',
  te: 'Telugu (తెలుగు)',
  mr: 'Marathi (मराठी)',
  kn: 'Kannada (ಕನ್ನಡ)',
  gu: 'Gujarati (ગુજરાતી)',
  ml: 'Malayalam (മലയാളം)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  od: 'Odia (ଓଡ଼ିଆ)',
  as: 'Assamese (অসমীয়া)',
  ur: 'Urdu (اردو)',
  hinglish: 'Hinglish',
  en: 'English',
};

// Regex ranges for Indian scripts
const SCRIPT_RANGES = {
  ta: /[\u0B80-\u0BFF]/g, // Tamil
  hi_mr: /[\u0900-\u0963\u0966-\u097F]/g, // Devanagari (excluding shared danda U+0964/U+0965)
  bn_as: /[\u0980-\u09FF]/g, // Bengali, Assamese
  te: /[\u0C00-\u0C7F]/g, // Telugu
  kn: /[\u0C80-\u0CFF]/g, // Kannada
  gu: /[\u0A80-\u0AFF]/g, // Gujarati
  ml: /[\u0D00-\u0D7F]/g, // Malayalam
  pa: /[\u0A00-\u0A7F]/g, // Gurmukhi (Punjabi)
  od: /[\u0B00-\u0B7F]/g, // Odia
  ur: /[\u0600-\u06FF]/g, // Perso-Arabic (Urdu, Arabic, Kashmiri, Sindhi, Persian)
};

// Non-Indic, non-Latin scripts (Chinese, Japanese, Korean, Cyrillic, Greek, Thai, Hebrew)
const OTHER_WORLD_SCRIPT_REGEX = /[\u0370-\u03FF\u0400-\u04FF\u0590-\u05FF\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/;

// Truly distinctive Marathi Devanagari words (NEVER include shared Hindi words like सरकारी, योजना, आधार, फॉर्म, नमस्कार!)
const MARATHI_DISTINCTIVE_WORDS = new Set([
  'आहे', 'आहेत', 'नाही', 'नाहीत', 'मला', 'माझ्या', 'माझी', 'माझा', 'माझे',
  'तुम्ही', 'तुम्हाला', 'तुमच्या', 'तुमची', 'तुमचा', 'आमच्या', 'आम्हाला',
  'मुलगी', 'मुलीच्या', 'मुलीसाठी', 'मुलीला', 'मुलासाठी', 'बहिणीसाठी',
  'शिक्षणासाठी', 'हवी', 'हवे', 'हवा', 'पाहिजे', 'पाहिजेत', 'नको',
  'काय', 'कसे', 'कशी', 'कसा', 'कोणत्या', 'कोणती', 'कोणते', 'कुठे', 'केव्हा', 'किती',
  'ताई', 'करा', 'करावे', 'करायचे', 'मिळेल', 'मिळते', 'मिळतात', 'सांगा', 'सांगाल',
  'दाखला', 'कागदपत्रे', 'गावात', 'शिलाई', 'गरोदर', 'शासकीय', 'शिष्यवृत्ती',
  'केंद्रात', 'बँकेत', 'शाळेत', 'दवाखाना', 'शेगडी', 'लग्न', 'पैसे', 'धान्य',
  'आणि', 'पण', 'किंवा', 'अर्जदार', 'येथे', 'तिथे', 'इथे', 'असते', 'होते', 'झाले',
  'माहितीसाठी', 'मदतीसाठी', 'योजनेची', 'योजनेसाठी', 'काढायचे', 'भरायचा',
]);

// Truly distinctive Hindi Devanagari words
const HINDI_DISTINCTIVE_WORDS = new Set([
  'हूँ', 'हूं', 'है', 'हैं', 'था', 'थी', 'थे', 'होगा', 'होगी', 'होंगे',
  'मुझे', 'मेरा', 'मेरी', 'मेरे', 'हमारा', 'हमारी', 'हमें', 'आपको', 'आपका', 'आपकी', 'आपके',
  'चाहिए', 'चाहिये', 'कैसे', 'क्या', 'कहाँ', 'कहां', 'क्यों', 'कब', 'कौन', 'कितना', 'कितनी',
  'बेटी', 'बेटियों', 'बेटा', 'पढ़ाई', 'दीदी', 'बहन', 'भैया',
  'बताइए', 'बताइये', 'बताओ', 'बताएं', 'बताये', 'सकती', 'सकता', 'सकते',
  'मिलेगा', 'मिलेगी', 'मिलता', 'मिलती', 'मिलते', 'करना', 'करें', 'करूँ', 'करवा', 'खुलवा', 'बनवा',
  'के', 'लिए', 'की', 'का', 'को', 'में', 'से', 'पर', 'नहीं', 'और', 'या', 'यह', 'वह',
  'अपना', 'अपनी', 'अपने', 'यहाँ', 'वहाँ', 'कृपया', 'नमस्ते', 'सवाल', 'जवाब', 'दस्तावेज़',
  'चूल्हा', 'गर्भवती', 'सिलाई', 'पक्का', 'मकान', 'बचत', 'खाता', 'छूट', 'मुफ़्त', 'मुफ्त',
]);

// Distinctive Nepali Devanagari markers
const NEPALI_DISTINCTIVE_WORDS = new Set([
  'छ', 'छु', 'छन्', 'छैन', 'तपाईं', 'तपाईंको', 'मेरो', 'हाम्रो', 'कसरी', 'केही', 'गर्न', 'चाहन्छु', 'नेपाल', 'नेपाली',
]);

// Distinctive Assamese words (beyond unique letters ৰ and ৱ)
const ASSAMESE_DISTINCTIVE_WORDS = new Set([
  'আঁচনি', 'ছোৱালী', 'ছোৱালীৰ', 'বাইদেউ', 'মই', 'মোৰ', 'আপোনাৰ', 'আপোনাক', 'আপুনি',
  'লাগে', 'পোৱা', 'কৰিব', 'পাৰিব', 'পাৰে', 'সোধক', 'কওক', 'হয়', 'নহয়', 'কেনেদৰে',
  'পঢ়াশুনা', 'বিনামূলীয়া', 'চৰকাৰী', 'ওচৰৰ', 'নমস্কাৰ', 'সাহায্য', 'বেংকত', 'পইচা',
  'চিলাই', 'চৌকা', 'দিয়ক', 'দিয়ে', 'থাকে', 'যাব', 'যাওক', 'আছে', 'নেকি', 'কেনেকৈ',
]);

// Distinctive Bengali words
const BENGALI_DISTINCTIVE_WORDS = new Set([
  'প্রকল্প', 'মেয়ে', 'মেয়ের', 'মেয়েদের', 'দিদি', 'আমি', 'আমার', 'আপনার', 'আপনাকে', 'আপনি',
  'চাই', 'দরকার', 'কিভাবে', 'কীভাবে', 'পড়াশোনা', 'পড়াশোনা', 'বিনামূল্যে', 'সরকারি',
  'কাছের', 'নমস্কার', 'সাহায্য', 'হবে', 'পাওয়া', 'পাওয়া', 'যায়', 'যায়', 'যাবে',
  'বলুন', 'জানতে', 'করতে', 'পারি', 'পারেন', 'নেই', 'টাকা', 'সেলাই', 'উনুন', 'রান্না',
  'কন্যাশ্রী', 'স্বাস্থ্যসাথী', 'করে', 'করুন', 'দেওয়া', 'দেওয়া', 'জন্য', 'কী',
]);

// Exclusive Romanized Urdu lexical markers (distinguish Roman Urdu from generic Hinglish)
const URDU_EXCLUSIVE_ROMAN = new Set([
  'assalam', 'assalamu', 'alaikum', 'alaikkum', 'salam', 'salaam', 'walaikum', 'adaab',
  'taleem', 'taaleem', 'imdad', 'imdaad', 'wazifa', 'wazeefa', 'hukumat', 'hukoomat',
  'khawateen', 'shukriya', 'meherbani', 'mehrbani', 'hamal', 'hamila', 'zachgi', 'zacha',
  'qarz', 'qarza', 'karobar', 'bewa', 'bewah', 'dastavez', 'dastawez', 'urdu', 'khuda',
  'hafiz', 'inshallah', 'mashallah', 'jazakallah', 'madrasa', 'mali', 'tibb', 'ilaaj',
]);

// Distinctive Urdu characters (not used in standard Arabic) and common Urdu words
const URDU_SPECIFIC_CHARS = /[ٹڈڑںےہھپچژگ]/;
const URDU_COMMON_WORDS = new Set([
  'ہے', 'ہیں', 'تھا', 'تھی', 'تھے', 'کا', 'کی', 'کے', 'کو', 'میں', 'سے', 'پر', 'نہیں',
  'مجھے', 'میرا', 'میری', 'آپ', 'اپنی', 'اپنا', 'چاہیے', 'کیسے', 'کیا', 'کہاں', 'کون',
  'مدد', 'تعلیم', 'سرکاری', 'بیٹی', 'بہن', 'پنشن', 'راشن', 'گیس', 'بینک', 'آدھار',
  'اسکیم', 'امداد', 'مفت', 'سلائی', 'حمل', 'علاج', 'قرض', 'مکان', 'بتائیں', 'کریں',
]);

// Multilingual Romanized Phonetic Vocabulary Dictionaries (distinctive words per language)
const ROMAN_VOCABULARY: Record<Exclude<LanguageCode, 'en'>, string[]> = {
  te: [
    'namaskaram', 'namaskaramu', 'sahayam', 'sahayamu', 'kavali', 'kavale', 'kavalante',
    'ammaayi', 'ammayi', 'ammaayiki', 'kumarte', 'kuthuru', 'kuthuriki', 'kosam', 'chaduvu',
    'pathakam', 'pathakalu', 'darakhasthu', 'darakhastu', 'meeseva', 'sachivalayam', 'aarogya',
    'pinchanu', 'pedalu', 'illu', 'pelli', 'thalli', 'pillalu', 'pillalaki', 'telugu',
    'cheppandi', 'andi', 'naaku', 'naku', 'naa', 'nenu', 'meeru', 'maaku', 'maa',
    'biddalu', 'prabhutva', 'ela', 'enti', 'emiti', 'emi', 'ekkadiki', 'vellali', 'akka',
    'kuttumashinu', 'poyyi', 'biyyam', 'runam', 'dabbu', 'podupu', 'garbhavathi', 'vaidyam',
    'asupathri', 'unnadi', 'undi', 'unnayi', 'untundi', 'vastundi', 'vasthundi', 'ostundi',
    'cheyali', 'cheyyali', 'mariyu', 'inka', 'ivvandi', 'telusukovali', 'thelusukovali',
    'dorukutundi', 'entha', 'eppudu', 'enduku', 'evaru', 'avunu', 'ledu', 'kaadu', 'gurinchi',
  ],
  ta: [
    'vanakkam', 'thozhi', 'udavi', 'udhavi', 'vendum', 'venum', 'vendume',
    'magal', 'magalin', 'magalukku', 'padipu', 'padippu', 'palli', 'kalluri',
    'thittam', 'thittangal', 'kalvi', 'maruthuva', 'maruthuvamanai', 'pengal',
    'vinnappam', 'tamil', 'solunga', 'sollunga', 'sollungo', 'kudumbam', 'kidaikuma',
    'enakku', 'enaku', 'epdi', 'eppadi', 'enna', 'enge', 'yaar', 'akka', 'thayyal',
    'aduppu', 'samayal', 'panam', 'semipu', 'kadan', 'veedu', 'oivuthiyam', 'muthiyor',
    'kaimpen', 'karppam', 'thaai', 'kuzhandhai', 'arisi', 'udavithogai', 'irukku', 'irukkira',
  ],
  kn: [
    'namaskara', 'sahaya', 'beku', 'bekagide', 'magalu', 'shaale', 'shikshana',
    'yojane', 'mahile', 'dakhale', 'kannada', 'heli', 'dayavittu', 'sarakara',
    'yavudu', 'nanna', 'nanage', 'hege', 'yenu', 'enu', 'yelli', 'elli', 'karnataka',
    'holige', 'aduge', 'ulithaya', 'maduve', 'hana', 'saala', 'mane', 'aaspathre',
    'garbhini', 'taayi', 'magu', 'akki', 'paditara', 'vidyarthivethana', 'sigutte',
  ],
  mr: [
    'madat', 'havi', 'have', 'mulgi', 'mulisathi', 'mulichya', 'shikshan', 'shikshanasathi',
    'aahe', 'aahet', 'nahi', 'kaay', 'kay', 'tai', 'dakhla', 'shasan', 'marathi',
    'kasa', 'kashi', 'kase', 'pahije', 'sanga', 'mala', 'mazya', 'mazi', 'maza',
    'shaskiya', 'kagadpatre', 'tumhi', 'tumhala', 'kuthe', 'shivan', 'shegdi',
    'lagna', 'garbhodar', 'aai', 'baal', 'rugnalaya', 'dhanya', 'tandul', 'karja',
    'vyavasay', 'bachat', 'gat', 'shishyavrutti', 'milate', 'milel',
  ],
  hi: [
    // Romanized Hindi is classified as 'hinglish' below; keep minimal unique markers only if needed
  ],
  bn: [
    'nomoshkar', 'sahajjo', 'shahajjo', 'chaye', 'chai', 'meye', 'meyeder', 'meyer',
    'porashona', 'prakalpa', 'prokolpo', 'bangla', 'bengali', 'janan', 'amar', 'amake',
    'apnar', 'dorkar', 'kibhabe', 'kivabe', 'kothay', 'kemon', 'bolun', 'taka', 'selai',
    'unun', 'ranna', 'kanyashree', 'swasthyasathi', 'sonchoy', 'biye', 'chikitsha',
    'shastho', 'bhatta', 'bidhoba', 'bari', 'chaal', 'gom', 'pabo', 'korbo', 'hobe',
  ],
  gu: [
    'joiye', 'joie', 'dikri', 'dikari', 'bhanatar', 'bhantar', 'gujarati', 'sahay',
    'kaho', 'mane', 'mari', 'maate', 'mate', 'tamne', 'kevi', 'rite', 'kyathi', 'shu', 'chhe', 'che', 'behen',
    'chulo', 'rasoi', 'silai', 'garbhvati', 'lagna', 'rupiya', 'dava', 'sarvar',
    'anaj', 'chokha', 'dhiran', 'vepar', 'makan', 'malse', 'karvu', 'kem', 'cho',
  ],
  ml: [
    'venam', 'vendath', 'makal', 'makalude', 'ente', 'njan', 'ningal', 'aanu', 'undu', 'illa',
    'avashyamundu', 'avashyam', 'thudarpadanam', 'thudarpadanathinu', 'padanam', 'paditham', 'padhathi',
    'malayalam', 'sahayikumo', 'enikku', 'eniku', 'engane', 'entha', 'enthu', 'evide',
    'chechi', 'thayyal', 'aduppu', 'sampadyam', 'kalyanam', 'panam', 'garbhini',
    'prasavam', 'amma', 'kunju', 'chikitsa', 'ashupathri', 'ari', 'vaypa', 'kudumbashree',
    'veedu', 'kittum', 'cheyyanam', 'parayu', 'akshaya', 'namaskaram', 'sahayam',
  ],
  pa: [
    'sat', 'sri', 'akal', 'chahidi', 'chahida', 'dhee', 'parhai', 'punjabi', 'dasso',
    'daso', 'mainu', 'menu', 'kive', 'kiven', 'kithe', 'ki', 'hai', 'bhenji', 'bhain',
    'chulha', 'rasoi', 'kapde', 'darzi', 'bacht', 'vyah', 'paise', 'garbhvati',
    'janepa', 'ilaj', 'dawai', 'kanak', 'chaul', 'karza', 'vapar', 'makan', 'milegi',
  ],
  ur: [
    'assalam', 'assalamu', 'alaikum', 'salam', 'salaam', 'walaikum', 'adaab', 'taleem', 'taaleem',
    'imdad', 'imdaad', 'urdu', 'hukumat', 'hukoomat', 'wazifa', 'wazeefa', 'khawateen',
    'behan', 'shukriya', 'meherbani', 'hamal', 'hamila', 'zachgi', 'qarz', 'qarza',
    'karobar', 'bewa', 'bewah', 'buzurg', 'dawa', 'aspatal', 'chahiye', 'dastavez',
    'zaroorat', 'madad', 'muft', 'khuda', 'hafiz',
  ],
  od: [
    'sahajya', 'darkar', 'darakar', 'jhia', 'jhiara', 'pathapadhara', 'pathapadha',
    'odia', 'oriya', 'kuha', 'kuhantu', 'mote', 'mora', 'apana', 'kemiti', 'kouthi',
    'kana', 'bhauni', 'chuli', 'rosei', 'silei', 'luga', 'bahaghara', 'tanka',
    'garbhabati', 'prasaba', 'chikitsa', 'chaula', 'runa', 'ghara', 'miliba', 'karibi',
  ],
  as: [
    'lage', 'suwali', 'sowali', 'shikshar', 'achoni', 'asoni', 'asomiya', 'assamese',
    'mok', 'mur', 'apunar', 'kenekoi', 'kene', 'kot', 'ki', 'baideu', 'koak', 'kobo',
    'choka', 'silai', 'kapor', 'biya', 'poisa', 'chikitsha', 'saul', 'ghar', 'pam', 'koribo',
  ],
  hinglish: [
    'namaste', 'madad', 'madat', 'chahiye', 'chahie', 'beti', 'ladki', 'bachi', 'bacchi',
    'padhai', 'padhaai', 'shiksha', 'batao', 'bataiye', 'bataye', 'batayein', 'btaiye', 'btao', 'bta', 'bata',
    'karo', 'karna', 'karein', 'kare', 'kre', 'krna', 'mujhe', 'meri', 'mera', 'mere',
    'apni', 'apna', 'apne', 'aap', 'aapka', 'aapki', 'hum', 'hume', 'humein',
    'kaise', 'kese', 'kya', 'kahan', 'kaha', 'kab', 'kyun', 'kyu', 'kaun', 'konsi', 'kaunsi',
    'kitna', 'kitni', 'kitne', 'didi', 'behen', 'sarkari', 'yojna',
    'milega', 'milegi', 'milenge', 'milta', 'milti', 'mile', 'sakti', 'sakta', 'sakte',
    'hai', 'hain', 'hoon', 'hun', 'nahi', 'nahin', 'liye', 'ke', 'ki', 'ka',
    'mein', 'me', 'se', 'ko', 'aur', 'ya', 'bahut', 'bohot', 'bhi', 'toh', 'lekin', 'agar',
    'kyuki', 'kyunki', 'koi', 'kuch', 'haan', 'ji', 'muft', 'chulha', 'silai', 'silaai', 'garbhvati',
    'shadi', 'shaadi', 'paisa', 'paise', 'bachat', 'khata', 'vidhwa', 'vriddha', 'buzurg',
    'ilaj', 'dawai', 'aspatal', 'anaj', 'chawal', 'gehun', 'karz', 'vyapar', 'makan',
    'ghar', 'pakka', 'dastavej', 'kagaz', 'banwana', 'banwayein', 'khulwana',
    'chhatravritti', 'poshan', 'dhanyawad', 'kripya', 'plz', 'zaroorat', 'sawaal', 'jawab',
  ],
};

// Direct local detection for popular world Latin languages (0ms, works even if Gemini detector is rate-limited)
const WORLD_LATIN_LANGS: { name: string; speechLang: string; words: Set<string> }[] = [
  {
    name: 'French',
    speechLang: 'fr-FR',
    words: new Set(['bonjour', 'bonsoir', 'merci', 'comment', 'pourquoi', 'pouvez', 'vous', 'voudrais', 'besoin', 'aide', 'fille', 'gouvernement', 'quelle', 'quelles', 'puis', 'obtenir', 'pour', 'les', 'des', 'une']),
  },
  {
    name: 'Spanish',
    speechLang: 'es-ES',
    words: new Set(['hola', 'gracias', 'como', 'puedo', 'quiero', 'necesito', 'ayuda', 'para', 'gobierno', 'beca', 'hija', 'donde', 'cuales', 'buenos', 'dias', 'documentos', 'solicitar', 'una', 'que']),
  },
  {
    name: 'German',
    speechLang: 'de-DE',
    words: new Set(['hallo', 'danke', 'bitte', 'wie', 'kann', 'ich', 'brauche', 'hilfe', 'regierung', 'tochter', 'wo', 'welche', 'guten', 'tag', 'fuer', 'mein', 'meine']),
  },
  {
    name: 'Portuguese',
    speechLang: 'pt-BR',
    words: new Set(['ola', 'obrigado', 'obrigada', 'posso', 'preciso', 'ajuda', 'governo', 'filha', 'onde', 'quais', 'bom', 'dia', 'como', 'documentos']),
  },
  {
    name: 'Italian',
    speechLang: 'it-IT',
    words: new Set(['ciao', 'grazie', 'come', 'posso', 'vorrei', 'aiuto', 'governo', 'figlia', 'dove', 'quali', 'buongiorno']),
  },
];

// Neutral domain words commonly typed in Latin script by speakers of ANY Indian language
const NEUTRAL_DOMAIN_WORDS = new Set([
  'gas', 'cylinder', 'lpg', 'ujjwala', 'pmuy', 'sukanya', 'samriddhi', 'yojana', 'ssy', 'pragati', 'aicte', 'nsp',
  'pmmvy', 'matru', 'vandana', 'vishwakarma', 'silai', 'sewing', 'machine', 'ayushman',
  'pmjay', 'ration', 'card', 'nfsa', 'mudra', 'loan', 'shg', 'lakhpati', 'didi', 'awas',
  'pmay', 'pension', 'aadhaar', 'aadhar', 'pan', 'bank', 'account', 'passbook', 'csc',
  'anganwadi', 'asha', 'sakhi', 'otp', 'helpline', 'scholarship', 'education', 'health',
  'maternity', 'housing', 'savings', 'hospital', 'doctor', 'school', 'college', 'fees',
  'scheme', 'schemes', 'free', 'form', 'apply', 'status', 'online', 'offline', 'ok', 'yes',
  'no', 'hi', 'hello', 'hey', 'thanks', 'thank',
]);

// Strong English grammar/function words that indicate an actual English sentence
const ENGLISH_GRAMMAR_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'am', 'be', 'been', 'being',
  'what', 'how', 'where', 'when', 'why', 'who', 'which', 'whose',
  'can', 'could', 'would', 'should', 'will', 'shall', 'may', 'might', 'must',
  'do', 'does', 'did', 'have', 'has', 'had',
  'this', 'that', 'these', 'those', 'there', 'here',
  'with', 'from', 'about', 'into', 'under', 'through', 'between', 'during', 'before', 'after',
  'please', 'want', 'need', 'tell', 'explain', 'show', 'give', 'find', 'know', 'understand',
  'daughter', 'mother', 'father', 'husband', 'wife', 'family', 'woman', 'women', 'girl', 'girls', 'child', 'children', 'pregnant', 'elderly', 'widow',
  'government', 'eligibility', 'eligible', 'documents', 'document', 'required', 'needed', 'benefits', 'benefit', 'process', 'steps', 'details', 'information', 'support', 'assistance', 'guidance',
  'my', 'our', 'your', 'her', 'his', 'their', 'they', 'we', 'she', 'he', 'you', 'for', 'and', 'but', 'not', 'all', 'any', 'some', 'much', 'many',
]);

class VoiceDetectionService {
  private recognition: any = null;
  private isListening = false;
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private vadTimer: number | null = null;
  private maxRecordTimer: number | null = null;
  private acousticSessionId = 0;
  private acousticStoppedManually = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 3;
      }
    }
  }

  public isSpeechRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  }

  public isAcousticDetectionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return !!(
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function' &&
      typeof (window as any).MediaRecorder !== 'undefined' &&
      geminiService.isAvailable()
    );
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = String(reader.result || '');
        const idx = dataUrl.indexOf(',');
        resolve(idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /**
   * FAST & ULTRA-PRECISE INITIAL ACOUSTIC LANGUAGE DETECTION (Step 1)
   * Uses a single shared MediaStream for:
   *  1. Real-time waveform volume callback
   *  2. Smart Voice Activity Detection (VAD) — auto-stops ~1.0s after user finishes speaking
   *  3. Native raw-audio Gemini multimodal language ID + transcription (NO en-IN Web Speech garbling!)
   *  4. Deterministic Unicode script cross-verification for zero mistakes
   */
  public async startAcousticAutoDetection(callbacks: {
    onStage: (stage: 'listening' | 'hearing' | 'analyzing') => void;
    onVolume: (level: number) => void;
    onInterim?: (text: string) => void;
    onResult: (result: DetectionResult) => void;
    onError: (error: string) => void;
    preferredLangCode?: LanguageCode | 'auto';
  }): Promise<void> {
    const { onStage, onVolume, onInterim, onResult, onError, preferredLangCode } = callbacks;

    // If raw-audio multimodal detection isn't available (offline or unsupported), fall back seamlessly to Web Speech API
    if (!this.isAcousticDetectionSupported()) {
      onStage('listening');
      this.startAudioVisualizer(onVolume);
      await this.startListening(
        (interim) => onInterim?.(interim),
        onResult,
        onError,
        preferredLangCode === 'auto' ? undefined : preferredLangCode
      );
      return;
    }

    // Stop any previous recording/recognition cleanly
    this.stopListening();
    const mySession = ++this.acousticSessionId;
    this.acousticStoppedManually = false;
    this.isListening = true;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      if (this.acousticSessionId !== mySession) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      this.mediaStream = stream;
      onStage('listening');

      // Pick fastest compact audio MIME type supported by browser
      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const chosenMime =
        preferredTypes.find((t) => (window as any).MediaRecorder.isTypeSupported?.(t)) || '';

      const chunks: Blob[] = [];
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime, audioBitsPerSecond: 32000 })
        : new MediaRecorder(stream);
      this.mediaRecorder = recorder;

      recorder.ondataavailable = (ev: BlobEvent) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      // Set up single shared AudioContext + AnalyserNode for BOTH visualizer and fast VAD
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      let hasHeardSpeech = false;
      let speechStartMs = 0;
      let lastSpeechMs = 0;
      let consecutiveSpeechFrames = 0;
      const startMs = Date.now();
      let stopTriggered = false;

      const triggerStop = () => {
        if (stopTriggered || this.acousticSessionId !== mySession) return;
        stopTriggered = true;
        if (this.vadTimer) {
          clearInterval(this.vadTimer);
          this.vadTimer = null;
        }
        if (this.maxRecordTimer) {
          clearTimeout(this.maxRecordTimer);
          this.maxRecordTimer = null;
        }
        if (recorder.state !== 'inactive') {
          try {
            recorder.stop();
          } catch {
            // ignore
          }
        }
      };

      if (AudioCtx) {
        this.audioContext = new AudioCtx();
        const source = this.audioContext.createMediaStreamSource(stream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        source.connect(this.analyser);

        const timeData = new Uint8Array(this.analyser.fftSize);
        const freqData = new Uint8Array(this.analyser.frequencyBinCount);

        // Adaptive noise floor calibration over first 250ms
        let ambientNoiseSum = 0;
        let ambientSamples = 0;

        this.vadTimer = window.setInterval(() => {
          if (this.acousticSessionId !== mySession || !this.analyser || stopTriggered) return;

          this.analyser.getByteTimeDomainData(timeData);
          this.analyser.getByteFrequencyData(freqData);

          // Calculate normalized RMS amplitude (0..100)
          let sumSq = 0;
          for (let i = 0; i < timeData.length; i++) {
            const centered = (timeData[i] - 128) / 128;
            sumSq += centered * centered;
          }
          const rms = Math.sqrt(sumSq / timeData.length) * 100;

          // Visual wave bar level
          let fSum = 0;
          for (let i = 0; i < freqData.length; i++) fSum += freqData[i];
          const avgFreq = fSum / freqData.length;
          onVolume(Math.min(100, Math.round((avgFreq / 96) * 100)));

          const now = Date.now();
          const elapsed = now - startMs;

          // Calibrate ambient noise floor briefly at start
          if (elapsed < 280) {
            ambientNoiseSum += rms;
            ambientSamples++;
            return;
          }

          const noiseFloor = ambientSamples > 0 ? ambientNoiseSum / ambientSamples : 1.5;
          const speechThreshold = Math.max(2.6, noiseFloor * 2.1);

          if (rms >= speechThreshold) {
            consecutiveSpeechFrames++;
            lastSpeechMs = now;
            if (!hasHeardSpeech && consecutiveSpeechFrames >= 3) {
              hasHeardSpeech = true;
              speechStartMs = now;
              onStage('hearing');
            }
          } else {
            consecutiveSpeechFrames = 0;
            // Auto-stop quickly (~950ms of silence) once user has spoken at least 550ms
            if (hasHeardSpeech && now - speechStartMs >= 550 && now - lastSpeechMs >= 950) {
              triggerStop();
            } else if (!hasHeardSpeech && elapsed >= 4200) {
              // No speech heard after 4.2s — stop cleanly
              triggerStop();
            }
          }
        }, 60);
      }

      // Hard upper cap of 5.0 seconds so detection is ALWAYS fast
      this.maxRecordTimer = window.setTimeout(() => {
        triggerStop();
      }, 5000);

      recorder.onstop = async () => {
        // Release microphone tracks immediately once recording stops!
        this.cleanupAcousticResources();
        this.isListening = false;

        if (this.acousticSessionId !== mySession) return;

        // If user cancelled or never spoke (and didn't manually finish)
        if (!hasHeardSpeech && !this.acousticStoppedManually) {
          onError('no-speech');
          return;
        }

        const audioBlob = new Blob(chunks, { type: chosenMime || 'audio/webm' });
        if (audioBlob.size < 1200) {
          onError('no-speech');
          return;
        }

        onStage('analyzing');

        try {
          const base64 = await this.blobToBase64(audioBlob);
          if (this.acousticSessionId !== mySession) return;

          const audioRes = await geminiService.detectLanguageFromAudio(
            base64,
            audioBlob.type || 'audio/webm'
          );

          if (this.acousticSessionId !== mySession) return;

          if (!audioRes || audioRes.isSilenceOrNoise || !audioRes.transcript) {
            onError('no-speech');
            return;
          }

          // Double cross-verification: verify BOTH spokenPhonetics (lexical words) AND native transcript!
          // Prevents close sister-language confusion (e.g. Telugu vs Kannada, Gujarati vs Marathi)
          let finalLang: LanguageCode = audioRes.languageCode;
          let finalConfidence = audioRes.confidence;

          if (audioRes.spokenPhonetics) {
            const phoneticCheck = this.classifyLanguageFromText(
              audioRes.spokenPhonetics,
              audioRes.languageCode
            );
            if (phoneticCheck.detectedLang === audioRes.languageCode) {
              finalConfidence = Math.max(finalConfidence, 98);
            } else if (
              audioRes.confidence < 95 &&
              phoneticCheck.confidence >= 95 &&
              phoneticCheck.detectedLang !== 'en' &&
              phoneticCheck.detectedLang !== 'hinglish'
            ) {
              // Only override when acoustic confidence is below 95% and lexical vocabulary decisively identifies a sister language
              finalLang = phoneticCheck.detectedLang;
              finalConfidence = Math.max(finalConfidence, 95);
            }
          } else {
            const scriptCheck = this.classifyLanguageFromText(
              audioRes.transcript,
              audioRes.languageCode
            );
            const hasNativeIndicScript =
              /[\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u0A80-\u0AFF\u0A00-\u0A7F\u0B00-\u0B7F\u0600-\u06FF\u0980-\u09FF\u0900-\u0963\u0966-\u097F]/.test(
                audioRes.transcript
              );
            if (hasNativeIndicScript && scriptCheck.confidence >= 96 && scriptCheck.detectedLang === audioRes.languageCode) {
              finalConfidence = Math.max(finalConfidence, 98);
            }
          }

          onResult({
            detectedLang: finalLang,
            confidence: finalConfidence,
            transcript: audioRes.transcript,
            isRealMicrophone: true,
            scriptName: SCRIPT_NAMES[finalLang] || audioRes.languageName,
            topCandidates: audioRes.topCandidates,
          });
        } catch (err: any) {
          console.warn('[VoiceDetectionService] Acoustic detection failed:', err);
          onError(err?.message || 'Acoustic language detection failed.');
        }
      };

      recorder.start(150);
    } catch (err: any) {
      this.cleanupAcousticResources();
      this.isListening = false;
      console.warn('[VoiceDetectionService] Microphone access failed:', err);
      onError(err?.name === 'NotAllowedError' ? 'not-allowed' : err?.message || 'Microphone unavailable.');
    }
  }

  /**
   * Immediately finish an in-progress acoustic recording and analyze what the user just spoke (zero wait!).
   */
  public finishAcousticDetectionNow(): void {
    this.acousticStoppedManually = true;
    if (this.vadTimer) {
      clearInterval(this.vadTimer);
      this.vadTimer = null;
    }
    if (this.maxRecordTimer) {
      clearTimeout(this.maxRecordTimer);
      this.maxRecordTimer = null;
    }
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
  }

  private cleanupAcousticResources(): void {
    if (this.vadTimer) {
      clearInterval(this.vadTimer);
      this.vadTimer = null;
    }
    if (this.maxRecordTimer) {
      clearTimeout(this.maxRecordTimer);
      this.maxRecordTimer = null;
    }
    this.mediaRecorder = null;
    this.stopAudioVisualizer();
  }

  /**
   * Listen to real microphone stream via Web Speech API
   */
  public async startListening(
    onInterim: (text: string) => void,
    onResult: (result: DetectionResult) => void,
    onError: (error: string) => void,
    preferredLangCode?: string
  ): Promise<void> {
    const SpeechRec =
      typeof window !== 'undefined'
        ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        : null;

    if (!SpeechRec) {
      onError('Browser does not support native speech recognition. Please tap your language card.');
      return;
    }

    // Request microphone permission dialog if needed
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const testStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        testStream.getTracks().forEach((track) => track.stop());
      }
    } catch (permErr: any) {
      console.warn('[VoiceDetectionService] Mic permission notice:', permErr);
    }

    try {
      if (this.recognition) {
        try {
          this.recognition.abort();
        } catch {
          // ignore
        }
        this.recognition = null;
      }

      this.recognition = new SpeechRec();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 3;
      this.isListening = true;

      const localeMap: Record<string, string> = {
        ta: 'ta-IN',
        hi: 'hi-IN',
        bn: 'bn-IN',
        te: 'te-IN',
        mr: 'mr-IN',
        kn: 'kn-IN',
        gu: 'gu-IN',
        ml: 'ml-IN',
        pa: 'pa-IN',
        ur: 'ur-IN',
        od: 'or-IN',
        or: 'or-IN',
        as: 'as-IN',
        hinglish: 'hi-IN',
        en: 'en-IN',
      };

      if (preferredLangCode && preferredLangCode !== 'auto' && localeMap[preferredLangCode]) {
        this.recognition.lang = localeMap[preferredLangCode];
      } else {
        const navLang = typeof navigator !== 'undefined' ? (navigator.language || '').toLowerCase() : '';
        const prefix = navLang.split('-')[0];
        this.recognition.lang = localeMap[prefix] || 'en-IN';
      }

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const currentTranscript = finalTranscript || interimTranscript;
        onInterim(currentTranscript);

        if (finalTranscript) {
          this.detectLanguageAsync(finalTranscript, preferredLangCode as LanguageCode | 'auto')
            .then((result) => {
              onResult({
                ...result,
                transcript: finalTranscript,
                isRealMicrophone: true,
              });
            })
            .catch(() => {
              const classified = this.classifyLanguageFromText(
                finalTranscript,
                preferredLangCode as LanguageCode | 'auto'
              );
              onResult({
                detectedLang: classified.detectedLang,
                confidence: classified.confidence,
                scriptName: classified.scriptName,
                transcript: finalTranscript,
                isRealMicrophone: true,
              });
            });
        }
      };

      this.recognition.onerror = (event: any) => {
        this.isListening = false;
        console.warn('[VoiceDetectionService] Error event:', event.error);
        onError(event.error || 'Speech recognition encountered an issue.');
      };

      this.recognition.onend = () => {
        this.isListening = false;
      };

      this.recognition.start();
    } catch (e: any) {
      this.isListening = false;
      console.warn('[VoiceDetectionService] Start failed:', e);
      onError(e.message || 'Microphone activation failed.');
    }
  }

  public stopListening(): void {
    this.acousticSessionId++; // Invalidate any in-flight acoustic analysis
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.onstop = null;
        this.mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
    this.cleanupAcousticResources();
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
    this.isListening = false;
  }

  /**
   * Synchronous AI Language Classification from text/transcript.
   * Evaluates Unicode scripts, script-disambiguation vocabularies (Hindi vs Marathi, Bengali vs Assamese, Urdu vs Arabic),
   * and Romanized Indian / English / World Latin heuristics.
   */
  public classifyLanguageFromText(
    text: string,
    preferredLangCode?: LanguageCode | 'auto'
  ): {
    detectedLang: LanguageCode;
    confidence: number;
    scriptName: string;
    needsGeminiVerification?: boolean;
    customLanguageName?: string;
    customSpeechLang?: string;
  } {
    const safePreferred: LanguageCode =
      preferredLangCode && preferredLangCode !== 'auto' ? preferredLangCode : 'en';

    if (!text || text.trim() === '') {
      return {
        detectedLang: safePreferred,
        confidence: 95,
        scriptName: SCRIPT_NAMES[safePreferred] || 'English',
      };
    }

    const cleaned = text.trim();

    // 0. Non-Indic world scripts (Chinese, Japanese, Korean, Cyrillic, Greek, Thai, Hebrew)
    if (OTHER_WORLD_SCRIPT_REGEX.test(cleaned)) {
      return {
        detectedLang: 'en',
        confidence: 85,
        scriptName: 'Auto-detected Language',
        customLanguageName: "the exact same language and script as the user's message",
        needsGeminiVerification: true,
      };
    }

    // 1-7. Unique single-language Indian scripts (100% deterministic)
    if (SCRIPT_RANGES.ta.test(cleaned)) {
      SCRIPT_RANGES.ta.lastIndex = 0;
      return { detectedLang: 'ta', confidence: 99, scriptName: SCRIPT_NAMES.ta };
    }
    if (SCRIPT_RANGES.te.test(cleaned)) {
      SCRIPT_RANGES.te.lastIndex = 0;
      return { detectedLang: 'te', confidence: 99, scriptName: SCRIPT_NAMES.te };
    }
    if (SCRIPT_RANGES.kn.test(cleaned)) {
      SCRIPT_RANGES.kn.lastIndex = 0;
      return { detectedLang: 'kn', confidence: 99, scriptName: SCRIPT_NAMES.kn };
    }
    if (SCRIPT_RANGES.ml.test(cleaned)) {
      SCRIPT_RANGES.ml.lastIndex = 0;
      return { detectedLang: 'ml', confidence: 99, scriptName: SCRIPT_NAMES.ml };
    }
    if (SCRIPT_RANGES.gu.test(cleaned)) {
      SCRIPT_RANGES.gu.lastIndex = 0;
      return { detectedLang: 'gu', confidence: 99, scriptName: SCRIPT_NAMES.gu };
    }
    if (SCRIPT_RANGES.pa.test(cleaned)) {
      SCRIPT_RANGES.pa.lastIndex = 0;
      return { detectedLang: 'pa', confidence: 99, scriptName: SCRIPT_NAMES.pa };
    }
    if (SCRIPT_RANGES.od.test(cleaned)) {
      SCRIPT_RANGES.od.lastIndex = 0;
      return { detectedLang: 'od', confidence: 99, scriptName: SCRIPT_NAMES.od };
    }

    // 8. Perso-Arabic script (Urdu vs Arabic/Persian/Kashmiri/Sindhi)
    if (SCRIPT_RANGES.ur.test(cleaned)) {
      SCRIPT_RANGES.ur.lastIndex = 0;
      const tokens = cleaned.replace(/[؟،۔!?.,()]/g, ' ').split(/\s+/).filter(Boolean);
      const hasUrduChar = URDU_SPECIFIC_CHARS.test(cleaned);
      const urduHits = tokens.filter((w) => URDU_COMMON_WORDS.has(w)).length;
      if (hasUrduChar || urduHits > 0 || preferredLangCode === 'ur') {
        return { detectedLang: 'ur', confidence: 98, scriptName: SCRIPT_NAMES.ur };
      }
      // Might be Arabic / Persian / Kashmiri — verify with Gemini
      return {
        detectedLang: 'ur',
        confidence: 70,
        scriptName: SCRIPT_NAMES.ur,
        needsGeminiVerification: true,
      };
    }

    // 9. Bengali vs Assamese script disambiguation
    if (SCRIPT_RANGES.bn_as.test(cleaned)) {
      SCRIPT_RANGES.bn_as.lastIndex = 0;
      const tokens = cleaned.replace(/[।?!,.;:()]/g, ' ').split(/\s+/).filter(Boolean);
      let asScore = 0;
      let bnScore = 0;

      // Assamese-exclusive letters ৰ (U+09F0) and ৱ (U+09F1)
      const asChars = cleaned.match(/[ৰৱ]/g);
      if (asChars) asScore += asChars.length * 5;
      // Bengali-exclusive letter র (U+09B0)
      const bnChars = cleaned.match(/র/g);
      if (bnChars) bnScore += bnChars.length * 5;

      for (const w of tokens) {
        if (ASSAMESE_DISTINCTIVE_WORDS.has(w)) asScore += 3;
        if (BENGALI_DISTINCTIVE_WORDS.has(w)) bnScore += 3;
      }

      if (asScore > bnScore) {
        return { detectedLang: 'as', confidence: 98, scriptName: SCRIPT_NAMES.as };
      }
      if (bnScore > asScore) {
        return { detectedLang: 'bn', confidence: 98, scriptName: SCRIPT_NAMES.bn };
      }
      // Tie-breaker: respect user's preferred language if it's Assamese or Bengali
      if (preferredLangCode === 'as') {
        return { detectedLang: 'as', confidence: 96, scriptName: SCRIPT_NAMES.as };
      }
      return { detectedLang: 'bn', confidence: 96, scriptName: SCRIPT_NAMES.bn };
    }

    // 10. Devanagari script disambiguation (Hindi vs Marathi vs Nepali)
    if (SCRIPT_RANGES.hi_mr.test(cleaned)) {
      SCRIPT_RANGES.hi_mr.lastIndex = 0;
      const tokens = cleaned.replace(/[।?!,.;:()]/g, ' ').split(/\s+/).filter(Boolean);
      let mrScore = 0;
      let hiScore = 0;
      let neScore = 0;

      // Marathi uses 'ळ' (retroflex lateral flap) extensively; standard Hindi rarely does
      const marathiLa = cleaned.match(/ळ/g);
      if (marathiLa) mrScore += marathiLa.length * 4;

      for (const w of tokens) {
        if (MARATHI_DISTINCTIVE_WORDS.has(w)) mrScore += 3;
        if (HINDI_DISTINCTIVE_WORDS.has(w)) hiScore += 3;
        if (NEPALI_DISTINCTIVE_WORDS.has(w)) neScore += 4;

        // Marathi postposition suffixes
        if (w.length > 4 && (w.endsWith('साठी') || w.endsWith('मध्ये') || w.endsWith('पासून') || w.endsWith('करिता'))) {
          mrScore += 3;
        }
      }

      if (neScore > hiScore && neScore > mrScore && neScore >= 4) {
        return {
          detectedLang: 'hi',
          confidence: 94,
          scriptName: 'Nepali (नेपाली)',
          customLanguageName: 'Nepali (नेपाली)',
          customSpeechLang: 'ne-NP',
          needsGeminiVerification: false,
        };
      }
      if (mrScore > hiScore) {
        return { detectedLang: 'mr', confidence: 98, scriptName: SCRIPT_NAMES.mr };
      }
      // If user explicitly chose Hinglish or Urdu and spoke via browser hi-IN/ur-IN mic (which outputs Devanagari),
      // preserve their chosen script mode instead of hijacking back to Devanagari Hindi!
      if (preferredLangCode === 'hinglish') {
        return { detectedLang: 'hinglish', confidence: 97, scriptName: SCRIPT_NAMES.hinglish };
      }
      if (preferredLangCode === 'ur') {
        return { detectedLang: 'ur', confidence: 97, scriptName: SCRIPT_NAMES.ur };
      }
      if (hiScore > mrScore) {
        return { detectedLang: 'hi', confidence: 98, scriptName: SCRIPT_NAMES.hi };
      }
      // Tie-breaker: respect user's preferred language if Marathi, else Hindi
      if (preferredLangCode === 'mr') {
        return { detectedLang: 'mr', confidence: 96, scriptName: SCRIPT_NAMES.mr };
      }
      return { detectedLang: 'hi', confidence: 96, scriptName: SCRIPT_NAMES.hi };
    }

    // 11. Latin script classification (Romanized Indian languages vs Hinglish vs English vs World languages)
    const cleanWords = cleaned
      .toLowerCase()
      .replace(/[^a-z\s']/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    if (cleanWords.length === 0) {
      return {
        detectedLang: safePreferred,
        confidence: 92,
        scriptName: SCRIPT_NAMES[safePreferred] || 'English',
      };
    }

    // Check for non-English world Latin languages (French, Spanish, German, Portuguese, Italian) directly!
    // Normalize accents (e.g. qué -> que, dónde -> donde, olá -> ola)
    const normalizedLatinWords = cleaned
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z\s']/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    let bestWorldLang: { name: string; speechLang: string; score: number } | null = null;
    for (const wl of WORLD_LATIN_LANGS) {
      let score = 0;
      for (const w of normalizedLatinWords) {
        if (wl.words.has(w)) score++;
      }
      if (score >= 2 && (!bestWorldLang || score > bestWorldLang.score)) {
        bestWorldLang = { name: wl.name, speechLang: wl.speechLang, score };
      }
    }
    if (bestWorldLang) {
      return {
        detectedLang: 'en',
        confidence: 96,
        scriptName: bestWorldLang.name,
        customLanguageName: bestWorldLang.name,
        customSpeechLang: bestWorldLang.speechLang,
        needsGeminiVerification: false,
      };
    }

    // Score all regional Romanized languages + Hinglish
    const regionalScores: Record<Exclude<LanguageCode, 'en'>, number> = {
      te: 0,
      ta: 0,
      kn: 0,
      mr: 0,
      hi: 0,
      bn: 0,
      gu: 0,
      ml: 0,
      pa: 0,
      od: 0,
      as: 0,
      ur: 0,
      hinglish: 0,
    };

    for (const [langCode, vocabList] of Object.entries(ROMAN_VOCABULARY) as [
      Exclude<LanguageCode, 'en'>,
      string[],
    ][]) {
      if (!vocabList.length) continue;
      for (const word of cleanWords) {
        if (vocabList.includes(word)) {
          regionalScores[langCode] += 3;
        } else if (word.length >= 5) {
          for (const marker of vocabList) {
            if (marker.length >= 5 && (word.startsWith(marker) || marker.startsWith(word))) {
              regionalScores[langCode] += 1;
              break;
            }
          }
        }
      }
    }

    // Find top regional Romanized language
    let bestRegionalLang: Exclude<LanguageCode, 'en'> | null = null;
    let bestRegionalScore = 0;
    for (const [lang, score] of Object.entries(regionalScores) as [
      Exclude<LanguageCode, 'en'>,
      number,
    ][]) {
      if (score > bestRegionalScore) {
        bestRegionalScore = score;
        bestRegionalLang = lang;
      } else if (
        score === bestRegionalScore &&
        score > 0 &&
        preferredLangCode &&
        preferredLangCode === lang
      ) {
        bestRegionalLang = lang;
      }
    }

    // Score English grammar words (distinct from neutral domain nouns like "gas", "card", "pension")
    let englishGrammarCount = 0;
    let neutralCount = 0;
    for (const w of cleanWords) {
      if (ENGLISH_GRAMMAR_WORDS.has(w)) englishGrammarCount++;
      if (NEUTRAL_DOMAIN_WORDS.has(w)) neutralCount++;
    }

    // Score exclusive Romanized Urdu markers (e.g. "Assalam alaikum", "taleem", "imdad", "wazifa", "hukumat")
    let urduExclusiveHits = 0;
    for (const w of cleanWords) {
      if (URDU_EXCLUSIVE_ROMAN.has(w)) urduExclusiveHits++;
    }

    // If the user wrote a clear full English sentence with just 1 incidental Indian proper noun/loanword, keep English!
    if (englishGrammarCount >= 3 && bestRegionalScore <= 3 && urduExclusiveHits === 0) {
      return {
        detectedLang: 'en',
        confidence: 98,
        scriptName: SCRIPT_NAMES.en,
      };
    }

    // Case A: Clear regional / Hinglish / Roman Urdu markers present!
    // Even if user mixes English loanwords like "education", "government", "help", "gas", "cylinder", "card":
    // e.g. "Namaste, mujhe meri beti ki education ke liye government help chahiye" -> Hinglish (or Hindi if UI=hi)!
    // e.g. "Assalam alaikum mujhe beti ki taleem ke liye imdad chahiye" -> Urdu!
    if (bestRegionalLang && bestRegionalScore >= 3) {
      // 1. Distinctive Romanized Urdu markers ALWAYS win over generic Hinglish!
      if (
        urduExclusiveHits >= 1 &&
        (bestRegionalLang === 'hinglish' || bestRegionalLang === 'ur' || preferredLangCode === 'ur')
      ) {
        return {
          detectedLang: 'ur',
          confidence: Math.min(98, 92 + urduExclusiveHits * 2),
          scriptName: SCRIPT_NAMES.ur,
          needsGeminiVerification: false,
        };
      }

      // 2. When user explicitly selected Urdu ('ur') or Hindi ('hi') in the app and types Romanized Hindustani
      //    (standard QWERTY phone keyboard!), respond in their chosen native script instead of switching to Hinglish!
      if (bestRegionalLang === 'hinglish') {
        if (preferredLangCode === 'ur') {
          return {
            detectedLang: 'ur',
            confidence: 96,
            scriptName: SCRIPT_NAMES.ur,
            needsGeminiVerification: false,
          };
        }
        if (preferredLangCode === 'hi') {
          return {
            detectedLang: 'hi',
            confidence: 96,
            scriptName: SCRIPT_NAMES.hi,
            needsGeminiVerification: false,
          };
        }
      }

      const isMixedOrAmbiguous = bestRegionalScore <= 4 && englishGrammarCount >= 2;
      return {
        detectedLang: bestRegionalLang,
        confidence: Math.min(98, 86 + bestRegionalScore * 2),
        scriptName: SCRIPT_NAMES[bestRegionalLang],
        needsGeminiVerification: isMixedOrAmbiguous,
      };
    }

    // Case B: Short neutral keyword query (e.g., "gas", "ration card", "pension", "sukanya", "hello")
    // Preserve the user's selected UI language so Tamil/Hindi/Bengali/etc. users typing a quick English keyword
    // STILL get answered in their chosen language!
    const allNeutralOrShort =
      cleanWords.length <= 3 &&
      neutralCount >= cleanWords.length - 1 &&
      englishGrammarCount === 0;

    if (allNeutralOrShort && preferredLangCode && preferredLangCode !== 'auto') {
      return {
        detectedLang: preferredLangCode,
        confidence: 95,
        scriptName: SCRIPT_NAMES[preferredLangCode],
      };
    }

    // Case C: Clear English sentence (strong English grammar, zero regional words)
    if (englishGrammarCount >= 2 && bestRegionalScore === 0) {
      return {
        detectedLang: 'en',
        confidence: 98,
        scriptName: SCRIPT_NAMES.en,
      };
    }

    // Case D: Single English word / short phrase when user's preferred language is English or auto
    if (englishGrammarCount >= 1 && bestRegionalScore === 0) {
      if (!preferredLangCode || preferredLangCode === 'auto' || preferredLangCode === 'en') {
        return {
          detectedLang: 'en',
          confidence: 95,
          scriptName: SCRIPT_NAMES.en,
        };
      }
      // If preferred language is regional and query is short/ambiguous, let Gemini check or respect preferred
      return {
        detectedLang: preferredLangCode,
        confidence: 80,
        scriptName: SCRIPT_NAMES[preferredLangCode],
        needsGeminiVerification: cleanWords.length >= 2,
      };
    }

    // Case E: Unknown Latin text (could be Romanized Tamil/Malayalam/Odia/Assamese/Spanish/French/etc.)
    if (preferredLangCode && preferredLangCode !== 'auto') {
      return {
        detectedLang: preferredLangCode,
        confidence: 78,
        scriptName: SCRIPT_NAMES[preferredLangCode],
        needsGeminiVerification: true,
      };
    }

    return {
      detectedLang: 'en',
      confidence: 70,
      scriptName: SCRIPT_NAMES.en,
      needsGeminiVerification: true,
    };
  }

  /**
   * Async neural detection combining deterministic script/vocabulary rules + Gemini API
   * when text is ambiguous, Romanized, or in a language outside the 14 built-in languages.
   */
  public async detectLanguageAsync(
    text: string,
    preferredLangCode?: LanguageCode | 'auto'
  ): Promise<DetectionResult> {
    const clean = (text || '').trim();
    const safePreferred: LanguageCode =
      preferredLangCode && preferredLangCode !== 'auto' ? preferredLangCode : 'en';

    if (!clean) {
      return {
        detectedLang: safePreferred,
        confidence: 95,
        transcript: '',
        isRealMicrophone: true,
        scriptName: SCRIPT_NAMES[safePreferred] || 'English',
      };
    }

    const local = this.classifyLanguageFromText(clean, preferredLangCode);

    // If local detection is deterministic and does NOT need Gemini verification, return immediately (0ms!)
    if (!local.needsGeminiVerification || !geminiService.isAvailable()) {
      return {
        detectedLang: local.detectedLang,
        confidence: local.confidence,
        scriptName: local.scriptName,
        transcript: clean,
        isRealMicrophone: true,
        customLanguageName: local.customLanguageName,
        customSpeechLang: local.customSpeechLang,
      };
    }

    // Verify ambiguous Romanized text or non-14 world/regional languages with Gemini
    try {
      const geminiRes = await geminiService.detectLanguageWithGemini(clean);
      if (geminiRes && geminiRes.languageCode) {
        const knownCodes = new Set<string>(Object.keys(SCRIPT_NAMES));
        if (knownCodes.has(geminiRes.languageCode)) {
          const code = geminiRes.languageCode as LanguageCode;
          return {
            detectedLang: code,
            confidence: geminiRes.confidence || 97,
            transcript: clean,
            isRealMicrophone: true,
            scriptName: SCRIPT_NAMES[code] || geminiRes.languageName,
          };
        }

        // Language outside the 14 built-in UI languages (e.g. Nepali, Bhojpuri, Konkani, French, Spanish, Arabic, etc.)
        return {
          detectedLang: safePreferred,
          confidence: geminiRes.confidence || 96,
          transcript: clean,
          isRealMicrophone: true,
          scriptName: geminiRes.languageName || geminiRes.languageCode,
          customLanguageName: geminiRes.languageName,
          customSpeechLang: geminiRes.speechLang || geminiRes.languageCode,
        };
      }
    } catch {
      // Offline / network error — fall back cleanly to local classification
    }

    return {
      detectedLang: local.detectedLang,
      confidence: local.confidence,
      scriptName: local.scriptName,
      transcript: clean,
      isRealMicrophone: true,
      customLanguageName: local.customLanguageName,
      customSpeechLang: local.customSpeechLang,
    };
  }

  /**
   * Real-time microphone audio visualizer
   */
  public async startAudioVisualizer(onVolume: (level: number) => void): Promise<boolean> {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return false;

      this.audioContext = new AudioCtx();
      const source = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 64;
      source.connect(this.analyser);

      const bufferLength = this.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const update = () => {
        if (!this.analyser) return;
        this.analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));
        onVolume(normalized);
        if (this.isListening) {
          requestAnimationFrame(update);
        }
      };
      requestAnimationFrame(update);
      return true;
    } catch {
      return false;
    }
  }

  public stopAudioVisualizer(): void {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch {
        // ignore
      }
      this.audioContext = null;
    }
    this.analyser = null;
  }
}

export const voiceDetectionService = new VoiceDetectionService();
