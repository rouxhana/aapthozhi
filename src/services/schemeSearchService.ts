import { SCHEMES_DATABASE, SchemeDatabaseRecord } from '../data/schemesDatabase';
import { LanguageCode } from '../types';

// Multilingual keywords dictionary for mapping queries across all 14 Indian languages:
// Tamil, Hindi, Telugu, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, Urdu, Hinglish, English
export const MULTILINGUAL_SEARCH_MAP: Record<string, string[]> = {
  gas: [
    'gas', 'cylinder', 'stove', 'cooking', 'kitchen', 'fuel', 'lpg', 'chulha', 'ujjwala', 'pmuy',
    // Hindi & Hinglish
    'rasoi', 'silinder', 'गैस', 'चूल्हा', 'रसोई', 'सिलेंडर', 'उज्ज्वला',
    // Telugu
    'poyyi', 'vantagadi', 'గ్యాస్', 'పొయ్యి', 'సిలిండర్', 'వంటగ్యాస్', 'ఉజ్జ్వల',
    // Tamil
    'aduppu', 'samayal', 'எரிவாயு', 'அடுப்பு', 'சிலிண்டர்', 'சமையல்', 'உஜ்வாலா', 'கேஸ்',
    // Kannada
    'ole', 'aduge', 'ಸಿಲಿಂಡರ್', 'ಅಡುಗೆ', 'ಅನಿಲ', 'ಉಜ್ವಲ', 'ಗ್ಯಾಸ್',
    // Marathi
    'shegdi', 'swayampak', 'गॅस', 'शेगडी', 'स्वयंपाक',
    // Bengali
    'unun', 'ranna', 'গ্যাস', 'সিলিন্ডার', 'উনুন', 'রান্না', 'উজ্জ্বলা',
    // Gujarati
    'chulo', 'ગેસ', 'ચૂલો', 'સિલિન્ડર', 'રસોઈ', 'ઉજ્જ્વલા',
    // Malayalam
    'പാചകവാതകം', 'ഗ്യാസ്', 'അടുപ്പ്', 'സിലിണ്ടർ', 'ഉജ്ജ്വല',
    // Punjabi
    'ਗੈਸ', 'ਚੁੱਲ੍ਹਾ', 'ਸਿਲੰਡਰ', 'ਰਸੋਈ', 'ਉਜਵਲਾ', 'ਉੱਜਵਲਾ',
    // Odia
    'chuli', 'rosei', 'ଗ୍ୟାସ୍', 'ଗ୍ୟାସ', 'ଚୁଲି', 'ସିଲିଣ୍ଡର', 'ରୋଷେଇ', 'ଉଜ୍ଜ୍ୱଳା',
    // Assamese
    'choka', 'গেছ', 'চিলিণ্ডাৰ', 'চৌকা', 'উজ্জ্বলা',
    // Urdu
    'گیس', 'چولہا', 'سلنڈر', 'باورچی خانہ', 'اجولا',
  ],
  sewing: [
    'sewing', 'sewing machine', 'stitching', 'tailor', 'tailoring', 'silai', 'vishwakarma',
    // Hindi & Hinglish
    'darzi', 'सिलाई', 'सिलाई मशीन', 'दर्जी', 'विश्वकर्मा',
    // Telugu
    'kuttumashinu', 'kuttadam', 'కుట్టుమిషన్', 'కుట్టు', 'విశ్వకర్మ',
    // Tamil
    'thayyal', 'thayyal iyanthiram', 'தையல்', 'தையல் இயந்திரம்', 'தையல் மெஷின்', 'விஸ்வகர்மா',
    // Kannada
    'holige', 'holige yanthra', 'ಹೊಲಿಗೆ', 'ಹೊಲಿಗೆ ಯಂತ್ರ', 'ವಿಶ್ವಕರ್ಮ',
    // Marathi
    'shivan', 'shivan yantra', 'शिलाई', 'शिलाई मशीन', 'शिवणकाम',
    // Bengali
    'selai', 'সেলাই', 'সেলাই মেশিন', 'দর্জি', 'বিশ্বকর্মা',
    // Gujarati
    'સિલાઈ', 'દરજી', 'સિલાઈ મશીન', 'વિશ્વકર્મા',
    // Malayalam
    'തയ്യൽ', 'തയ്യൽ മെഷീൻ', 'വിശ്വകർമ്മ',
    // Punjabi
    'ਸਿਲਾਈ', 'ਦਰਜ਼ੀ', 'ਸਿਲਾਈ ਮਸ਼ੀਨ', 'ਵਿਸ਼ਵਕਰਮਾ',
    // Odia
    'silei', 'ସିଲେଇ', 'ସିଲେଇ ମେସିନ୍', 'ବିଶ୍ୱକର୍ମା',
    // Assamese
    'চিলাই', 'চিলাই মেচিন', 'বিশ্বকৰ্মা',
    // Urdu
    'سلائی', 'درزی', 'سلائی مشین', 'وشوکرما',
  ],
  education: [
    'education', 'scholarship', 'school', 'college', 'student', 'study', 'books', 'fees',
    'degree', 'diploma', 'engineering', 'pragati', 'aicte', 'nsp', 'tuition', 'hostel',
    // Hindi & Hinglish
    'padhai', 'padhaai', 'shiksha', 'chhatravritti', 'vidyalaya', 'पढ़ाई', 'शिक्षा', 'छात्रवृत्ति', 'स्कूल', 'कॉलेज', 'फीस', 'प्रगति',
    // Telugu
    'chaduvu', 'pathashala', 'vidyarthi', 'చదువు', 'పాఠశాల', 'విద్యార్థి', 'ఫీజు', 'స్కాలర్‌షిప్', 'ప్రగతి', 'విద్య', 'కూతురు', 'కూతురి', 'కళాశాల',
    // Tamil
    'kalvi', 'padipu', 'padippu', 'palli', 'kalluri', 'udavithogai', 'கல்வி', 'படிப்பு', 'பள்ளி', 'கல்லூரி', 'உதவித்தொகை', 'மாணவி', 'பிரகதி',
    // Kannada
    'shikshana', 'shaale', 'vidyarthivethana', 'ಶಿಕ್ಷಣ', 'ಶಾಲೆ', 'ವಿದ್ಯಾರ್ಥಿವೇತನ', 'ಕಾಲೇಜು', 'ಶುಲ್ಕ', 'ಪ್ರಗತಿ',
    // Marathi
    'shikshan', 'shala', 'shishyavrutti', 'शिक्षण', 'शाळा', 'शिष्यवृत्ती', 'कॉलेज', 'प्रगती',
    // Bengali
    'porashona', 'kanyashree', 'শিক্ষা', 'পড়াশোনা', 'পড়াশোনা', 'স্কলারশিপ', 'বৃত্তি', 'কন্যাশ্রী', 'স্কুল', 'কলেজ', 'প্রগতি',
    // Gujarati
    'bhanatar', 'bhantar', 'શિક્ષણ', 'ભણતર', 'શિષ્યવૃત્તિ', 'શાળા', 'કોલેજ', 'ફી', 'પ્રગતિ',
    // Malayalam
    'padanam', 'paditham', 'വിദ്യാഭ്യാസം', 'സ്കോളർഷിപ്പ്', 'പഠനം', 'സ്കൂൾ', 'കോളേജ്', 'പ്രഗതി',
    // Punjabi
    'parhai', 'ਪੜ੍ਹਾਈ', 'ਸਿੱਖਿਆ', 'ਵਜ਼ੀਫ਼ਾ', 'ਸਕਾਲਰਸ਼ਿਪ', 'ਸਕੂਲ', 'ਕਾਲਜ', 'ਫੀਸ', 'ਪ੍ਰਗਤੀ',
    // Odia
    'pathapadha', 'ଶିକ୍ଷା', 'ପାଠପଢ଼ା', 'ବୃତ୍ତି', 'ସ୍କୁଲ', 'କଲେଜ', 'ପ୍ରଗତି',
    // Assamese
    'shikshar', 'শিক্ষা', 'পঢ়াশুনা', 'জলপানি', 'বৃত্তি', 'বিদ্যালয়', 'কলেজ', 'প্ৰগতি',
    // Urdu
    'taleem', 'wazifa', 'تعلیم', 'پڑھائی', 'وظیفہ', 'اسکالرشپ', 'اسکول', 'کالج', 'فیس',
  ],
  maternity: [
    'pregnant', 'pregnancy', 'baby', 'maternity', 'delivery', 'pmmvy', 'matru', 'vandana',
    'nutrition', 'poshan', 'anganwadi', 'lactating', 'newborn', 'antenatal',
    // Hindi & Hinglish
    'garbh', 'garbhvati', 'prasuti', 'shishu', 'गर्भावस्था', 'गर्भवती', 'प्रसूति', 'मातृ वंदना', 'आँगनवाड़ी', 'आंगनवाड़ी', 'पोषण',
    // Telugu
    'garbhavathi', 'prasavam', 'గర్భవతి', 'గర్భిణీ', 'ప్రసవం', 'తల్లి', 'బిడ్డ', 'అంగన్‌వాడీ', 'మాతృ వందన',
    // Tamil
    'karppam', 'kuzhandhai', 'மகப்பேறு', 'கர்ப்பிணி', 'தாய்', 'குழந்தை', 'பிரசவம்', 'அங்கன்வாடி', 'மாத்ரு வந்தனா',
    // Kannada
    'garbhini', 'ಗರ್ಭಿಣಿ', 'ತಾಯಿ', 'ಮಗು', 'ಹೆರಿಗೆ', 'ಅಂಗನವಾಡಿ', 'ಮಾತೃ ವಂದನಾ',
    // Marathi
    'garbhodar', 'गरोदर', 'प्रसूती', 'अंगणवाडी', 'मातृ वंदना',
    // Bengali
    'মাতৃত্ব', 'গর্ভবতী', 'প্রসূতি', 'অঙ্গনওয়াড়ি', 'মাতৃ বন্দনা',
    // Gujarati
    'ગર્ભવતી', 'સગર્ભા', 'પ્રસૂતિ', 'આંગણવાડી', 'માતૃ વંદના',
    // Malayalam
    'ഗർഭിണി', 'പ്രസവം', 'കുഞ്ഞ്', 'അങ്കണവാടി', 'മാതൃ വന്ദന',
    // Punjabi
    'janepa', 'ਗਰਭਵਤੀ', 'ਜਣੇਪਾ', 'ਆਂਗਣਵਾੜੀ', 'ਮਾਤਰੂ ਵੰਦਨਾ',
    // Odia
    'garbhabati', 'ଗର୍ଭବତୀ', 'ପ୍ରସବ', 'ଶିଶୁ', 'ଅଙ୍ଗନୱାଡି', 'ମାତୃ ବନ୍ଦନା',
    // Assamese
    'গৰ্ভৱতী', 'প্ৰসূতি', 'অংগনৱাড়ী', 'মাতৃ বন্দনা',
    // Urdu
    'hamal', 'zachgi', 'حمل', 'حاملہ', 'زچگی', 'آنگن واڑی', 'ماترو وندنا',
  ],
  savings: [
    'savings', 'sukanya', 'samriddhi', 'ssy', 'marriage', 'deposit', 'post office', 'interest',
    // Hindi & Hinglish
    'bachat', 'khata', 'shadi', 'shaadi', 'बचत', 'खाता', 'शादी', 'सुकन्या',
    // Telugu
    'podupu', 'pelli', 'ఖాతా', 'పొదుపు', 'పెళ్లి', 'సుకన్య', 'సుకున్య',
    // Tamil
    'semipu', 'thirumanam', 'சேமிப்பு', 'திருமணம்', 'சுகன்யா',
    // Kannada
    'ulithaya', 'maduve', 'ಉಳಿತಾಯ', 'ಮದುವೆ', 'ಸುಕನ್ಯಾ',
    // Marathi
    'lagna', 'बचत', 'लग्न', 'सुकन्या',
    // Bengali
    'sonchoy', 'সঞ্চয়', 'সুকন্যা', 'বিয়ে',
    // Gujarati
    'બચત', 'લગ્ન', 'સુકન્યા',
    // Malayalam
    'sampadyam', 'kalyanam', 'സമ്പാദ്യം', 'കല്യാണം', 'സുകന്യ',
    // Punjabi
    'bacht', 'vyah', 'ਬੱਚਤ', 'ਵਿਆਹ', 'ਸੁਕੰਨਿਆ',
    // Odia
    'bahaghara', 'ସଞ୍ଚୟ', 'ବାହାଘର', 'ସୁକନ୍ୟା',
    // Assamese
    'সঞ্চয়', 'বিয়া', 'সুকন্যা',
    // Urdu
    'بچت', 'شادی', 'سکنیا',
  ],
  pension: [
    'pension', 'elderly', 'senior', 'old age', 'widow', 'destitute', 'retirement', 'disabled', 'nsap',
    // Hindi & Hinglish
    'vriddha', 'vidhwa', 'buzurg', 'viklang', 'पेंशन', 'वृद्धावस्था', 'विधवा', 'बुजुर्ग', 'दिव्यांग',
    // Telugu
    'pinchanu', 'vruddhulu', 'vidhava', 'పింఛను', 'పింఛన్', 'పెన్షన్', 'వృద్ధులు', 'విధవ', 'వితంతువు', 'దివ్యాంగులు',
    // Tamil
    'oivuthiyam', 'muthiyor', 'kaimpen', 'மாற்றுத்திறனாளி', 'ஓய்வூதியம்', 'முதியோர்', 'விதவை', 'பென்ஷன்',
    // Kannada
    'vruddha', 'vidhava', 'ಅಂಗವಿಕಲ', 'ಪಿಂಚಣಿ', 'ವೃದ್ಧಾಪ್ಯ', 'ವಿಧವಾ', 'ವಿಧವೆ',
    // Marathi
    'nivruttivetan', 'पेन्शन', 'निवृत्तिवेतन', 'वृद्ध', 'विधवा', 'दिव्यांग',
    // Bengali
    'bidhoba', 'bhatta', 'পেনশন', 'বার্ধক্য', 'বিধবা', 'প্রতিবন্ধী', 'ভাতা',
    // Gujarati
    'પેન્શન', 'વિધવા', 'વૃદ્ધ', 'દિવ્યાંગ',
    // Malayalam
    'പെൻഷൻ', 'വാർദ്ധക്യ', 'വിധവ', 'വികലാംഗ',
    // Punjabi
    'ਪੈਨਸ਼ਨ', 'ਬੁਢਾਪਾ', 'ਬਜ਼ੁਰਗ', 'ਵਿਧਵਾ', 'ਅੰਗਹੀਣ',
    // Odia
    'ପେନସନ', 'ବାର୍ଦ୍ଧକ୍ୟ', 'ବୟସ୍କ', 'ବିଧବା', 'ଦିବ୍ୟାଙ୍ଗ',
    // Assamese
    'পেঞ্চন', 'বৃদ্ধ', 'বিধৱা', 'দিব্যাংগ',
    // Urdu
    'bewa', 'پنشن', 'بیوہ', 'بزرگ', 'معذور',
  ],
  health: [
    'ayushman', 'pmjay', 'arogya', 'hospital', 'treatment', 'health card', 'health insurance', 'medical', 'surgery', 'cashless',
    // Hindi & Hinglish
    'swasthya', 'ilaj', 'aspatal', 'स्वास्थ्य', 'इलाज', 'अस्पताल', 'आयुष्मान',
    // Telugu
    'aarogya', 'aarogyasri', 'vaidyam', 'asupathri', 'ఆరోగ్యం', 'వైద్యం', 'ఆసుపత్రి', 'ఆయుష్మాన్', 'ఆరోగ్యశ్రీ',
    // Tamil
    'maruthuva', 'sugadharam', 'maruthuvamanai', 'மருத்துவம்', 'சுகாதாரம்', 'மருத்துவமனை', 'ஆயுஷ்மான்', 'சிகிச்சை',
    // Kannada
    'aaspathre', 'ಆರೋಗ್ಯ', 'ವೈದ್ಯಕೀಯ', 'ಆಸ್ಪತ್ರೆ', 'ಆಯುಷ್ಮಾನ್', 'ಚಿಕಿತ್ಸೆ',
    // Marathi
    'arogya', 'rugnalaya', 'आरोग्य', 'रुग्णालय', 'दवाखाना', 'आयुष्मान', 'उपचार',
    // Bengali
    'shastho', 'chikitsha', 'swasthyasathi', 'স্বাস্থ্য', 'হাসপাতাল', 'চিকিৎসা', 'আয়ুষ্মান', 'স্বাস্থ্যসাথী',
    // Gujarati
    'sarvar', 'આરોગ્ય', 'હોસ્પિટલ', 'સારવાર', 'આયુष्मान', 'આયુષ્માન',
    // Malayalam
    'chikitsa', 'ashupathri', 'ആരോഗ്യം', 'ചികിത്സ', 'ആശുപത്രി', 'ആയുഷ്മാൻ',
    // Punjabi
    'ਸਿਹਤ', 'ਇਲਾਜ', 'ਹਸਪਤਾਲ', 'ਆਯੁਸ਼ਮਾਨ',
    // Odia
    'ସ୍ୱାସ୍ଥ୍ୟ', 'ଡାକ୍ତରଖାନା', 'ଚିକିତ୍ସା', 'ଆୟୁଷ୍ମାନ',
    // Assamese
    'স্বাস্থ্য', 'চিকিৎসা', 'চিকিৎসালয়', 'আয়ুষ্মান',
    // Urdu
    'صحت', 'علاج', 'ہسپتال', 'آیوشمان',
  ],
  ration: [
    'ration', 'ration card', 'food grains', 'rice', 'wheat', 'grains', 'pds', 'nfsa', 'antyodaya',
    // Hindi & Hinglish
    'anaj', 'chawal', 'gehun', 'राशन', 'राशन कार्ड', 'अनाज', 'चावल', 'गेहूं',
    // Telugu
    'biyyam', 'aaharam', 'రేషన్', 'రేషన్ కార్డు', 'బియ్యం', 'ఆహారం',
    // Tamil
    'kudumba attai', 'arisi', 'ரேஷன்', 'ரேஷன் கார்டு', 'குடும்ப அட்டை', 'அரிசி',
    // Kannada
    'akki', 'paditara', 'ಪಡಿತರ', 'ಪಡಿತರ ಚೀಟಿ', 'ಅಕ್ಕಿ',
    // Marathi
    'dhanya', 'tandul', 'रेशन', 'रेशन कार्ड', 'अन्नधान्य', 'तांदूळ',
    // Bengali
    'রেশন', 'রেশন কার্ড', 'চাল', 'গম', 'খাদ্য',
    // Gujarati
    'રેશન', 'રેશન કાર્ડ', 'અનાજ', 'ચોખા',
    // Malayalam
    'റേഷൻ', 'റേഷൻ കാർഡ്', 'അരി', 'ഭക്ഷ്യധാന്യം',
    // Punjabi
    'kanak', 'chaul', 'ਰਾਸ਼ਨ', 'ਰਾਸ਼ਨ ਕਾਰਡ', 'ਕਣਕ', 'ਚੌਲ',
    // Odia
    'chaula', 'ରାସନ', 'ରାସନ କାର୍ଡ', 'ଚାଉଳ', 'ଖାଦ୍ୟଶସ୍ୟ',
    // Assamese
    'saul', 'ৰেচন', 'ৰেচন কাৰ্ড', 'চাউল', 'খাদ্য',
    // Urdu
    'راشن', 'راشن کارڈ', 'اناج', 'چاول', 'گندم',
  ],
  loan: [
    'loan', 'mudra', 'business', 'credit', 'self help', 'shg', 'lakhpati', 'entrepreneur', 'microfinance', 'startup',
    // Hindi & Hinglish
    'karz', 'rin', 'vyapar', 'swarojgar', 'कर्ज', 'लोन', 'मुद्रा', 'ऋण', 'व्यापार', 'स्वरोजगार', 'स्वयं सहायता समूह', 'लखपति',
    // Telugu
    'runam', 'vyaparam', 'రుణం', 'లోన్', 'ముద్రా', 'వ్యాపారం', 'స్వయం సహాయక సంఘం', 'డ్వాక్రా', 'లఖ్‌పతి',
    // Tamil
    'kadan', 'thozhil', 'suya thozhil', 'கடன்', 'முத்ரா', 'தொழில்', 'சுயதொழில்', 'மகளிர் குழு', 'சுய உதவிக்குழு',
    // Kannada
    'saala', 'vyapara', 'swaudyoga', 'ಸಾಲ', 'ಮುದ್ರಾ', 'ವ್ಯಾಪಾರ', 'ಸ್ವಯಂ ಉದ್ಯೋಗ', 'ಸ್ತ್ರೀ ಶಕ್ತಿ ಸಂಘ',
    // Marathi
    'karja', 'vyavasay', 'swayamrojgar', 'कर्ज', 'मुद्रा', 'व्यवसाय', 'स्वयंरोजगार', 'बचत गट',
    // Bengali
    'ঋণ', 'লোন', 'ব্যবসা', 'স্বনির্ভর', 'মুদ্রা',
    // Gujarati
    'dhiran', 'vepar', 'ધિરાણ', 'લોન', 'વેપાર', 'મુદ્રા', 'સખી મંડળ',
    // Malayalam
    'vaypa', 'kudumbashree', 'വായ്പ', 'ലോൺ', 'ബിസിനസ്സ്', 'കുടുംബശ്രീ', 'മുദ്ര',
    // Punjabi
    'karza', 'vapar', 'ਕਰਜ਼ਾ', 'ਲੋਨ', 'ਵਪਾਰ', 'ਸਵੈ ਰੁਜ਼ਗਾਰ', 'ਮੁਦਰਾ',
    // Odia
    'runa', 'ଋଣ', 'ଲୋନ୍', 'ବ୍ୟବସାୟ', 'ମିଶନ ଶକ୍ତି', 'ମୁଦ୍ରା',
    // Assamese
    'ঋণ', 'লোন', 'ব্যৱসায়', 'স্ব-সহায়ক গোট', 'আত্মসহায়ক গোট', 'মুদ্ৰা',
    // Urdu
    'qarz', 'karobar', 'قرض', 'لون', 'کاروبار', 'مدرا',
  ],
  housing: [
    'housing', 'house', 'pucca', 'awas', 'shelter', 'roof', 'pmay', 'home construction',
    // Hindi & Hinglish
    'makan', 'pakka', 'मकान', 'आवास', 'प्रधानमंत्री आवास', 'पक्का मकान',
    // Telugu
    'illu', 'gruham', 'ఇల్లు', 'గృహం', 'ఆవాస్', 'పక్కా ఇల్లు',
    // Tamil
    'veedu', 'kudisai', 'வீடு', 'ஆவாஸ்', 'குடிசை',
    // Kannada
    'mane', 'vasathi', 'ಮನೆ', 'ವಸತಿ', 'ಆವಾಸ್',
    // Marathi
    'nivas', 'आवास', 'पक्के घर', 'घरकुल',
    // Bengali
    'বাড়ি', 'বাসস্থান', 'আবাস', 'পাকা বাড়ি',
    // Gujarati
    'મકાન', 'આવાસ', 'પાકું મકાન',
    // Malayalam
    'വീട്', 'ഭവനം', 'പാർപ്പിടം', 'ആവാസ്',
    // Punjabi
    'ਮਕਾਨ', 'ਆਵਾਸ', 'ਪੱਕਾ ਮਕਾਨ',
    // Odia
    'ଘର', 'ବାସଗୃହ', 'ଆବାସ', 'ପକ୍କା ଘର',
    // Assamese
    'ঘৰ', 'বাসগৃহ', 'আৱাস', 'পকী ঘৰ',
    // Urdu
    'مکان', 'آواس', 'پکا مکان',
  ],
  agriculture: [
    'farmer', 'farming', 'kisan', 'agriculture', 'crop', 'pm-kisan', 'pm kisan', 'tractor', 'seeds', 'irrigation',
    // Hindi & Marathi
    'kheti', 'fasal', 'shetkari', 'किसान', 'खेती', 'फसल', 'शेतकरी', 'शेती',
    // Tamil & Telugu & Kannada
    'vivasaayam', 'vivasaayi', 'rythu', 'raitha', 'விவசாயம்', 'விவசாயி', 'రైతు', 'వ్యవసాయం', 'ರೈತ', 'ಕೃಷಿ',
    // Bengali, Gujarati, Malayalam, Punjabi, Odia, Assamese, Urdu
    'কৃষক', 'কৃষি', 'ખેડૂત', 'കർഷകൻ', 'ਕਿਸਾਨ', 'ଚାଷୀ', 'খেতিয়ক', 'کسان',
  ],
};

// Canonical database anchor terms for each multilingual concept key
// (Ensures e.g. 'maternity' matches schemes whose category/keywords use 'motherhood', 'pregnant', 'matru', 'pmmvy')
const CONCEPT_DB_ANCHORS: Record<string, string[]> = {
  gas: ['gas', 'ujjwala', 'pmuy', 'lpg', 'cylinder', 'cooking', 'stove'],
  sewing: ['sewing', 'silai', 'vishwakarma', 'tailor', 'stitching'],
  education: ['education', 'scholarship', 'college', 'school', 'pragati', 'student', 'study'],
  maternity: ['maternity', 'motherhood', 'pregnant', 'matru', 'pmmvy', 'delivery', 'baby', 'nutrition'],
  savings: ['savings', 'sukanya', 'ssy', 'marriage', 'deposit'],
  pension: ['pension', 'elderly', 'widow', 'senior', 'old age', 'nsap'],
  health: ['ayushman', 'pmjay', 'arogya', 'hospital', 'medical', 'treatment', 'health card'],
  ration: ['ration', 'ration card', 'pds', 'nfsa', 'antyodaya anna', 'food grains'],
  loan: ['loan', 'mudra', 'lakhpati', 'shg', 'self help', 'entrepreneur', 'micro'],
  housing: ['housing', 'awas', 'pmay', 'pucca', 'shelter'],
  agriculture: ['agriculture', 'kisan', 'farmer', 'farming', 'crop'],
};

// Specific scheme identifiers that unambiguously reference a government scheme even as a single word
const SPECIFIC_SCHEME_TERMS = new Set([
  'sukanya', 'ssy', 'ujjwala', 'pmuy', 'pragati', 'aicte', 'nsp', 'pmmvy', 'matru', 'vandana',
  'vishwakarma', 'silai', 'ayushman', 'pmjay', 'arogya', 'mudra', 'lakhpati', 'pmay', 'awas',
  'kisan', 'kanyashree', 'swasthyasathi', 'nsap', 'nfsa', 'antyodaya', 'anganwadi', 'ration',
  'scholarship', 'pension', 'sewing',
]);

// Generic everyday words that appear in industrial/MSME scheme titles and must NOT solo-trigger strict matches
const GENERIC_NON_SCHEME_WORDS = new Set([
  'capital', 'high', 'low', 'water', 'drinking', 'boil', 'fever', 'night', 'last', 'day',
  'time', 'year', 'safe', 'safely', 'state', 'central', 'national', 'child', 'children',
  'power', 'energy', 'development', 'special', 'general', 'system', 'level', 'small',
  'large', 'best', 'real', 'home', 'life', 'work', 'food', 'care', 'cold', 'cough',
  'pain', 'sick', 'doctor', 'call', 'phone', 'number', 'scam', 'fraud', 'police',
]);

// English stop words that must NEVER trigger keyword matches on scheme text
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'of', 'for', 'by', 'as', 'if', 'or', 'no', 'so',
  'do', 'go', 'up', 'hi', 'me', 'my', 'we', 'he', 'it', 'us', 'and', 'but',
  'not', 'all', 'any', 'can', 'did', 'has', 'had', 'her', 'his', 'how', 'may',
  'new', 'now', 'old', 'one', 'our', 'out', 'own', 'say', 'she', 'too', 'two',
  'use', 'way', 'who', 'why', 'you', 'get', 'got', 'ask', 'yes', 'hey',
  'from', 'have', 'here', 'into', 'just', 'know', 'like', 'make', 'more',
  'much', 'must', 'need', 'only', 'over', 'some', 'such', 'take', 'tell',
  'than', 'that', 'them', 'then', 'they', 'this', 'very', 'want', 'well',
  'what', 'when', 'will', 'with', 'your', 'about', 'could', 'doing', 'every',
  'first', 'give', 'good', 'help', 'hello', 'please', 'right', 'should',
  'show', 'thank', 'thanks', 'their', 'there', 'these', 'think', 'those',
  'where', 'which', 'would', 'explain', 'details', 'information', 'scheme',
  'schemes', 'government', 'india', 'indian', 'woman', 'women', 'girl', 'girls',
  'card', 'money', 'free', 'apply', 'form', 'process', 'status',
]);

const isLatinToken = (s: string): boolean => /^[a-z0-9\s'-]+$/.test(s);

/** Word-boundary matcher for Latin tokens so "ration" NEVER falsely matches "operation" or "corporation"! */
const matchesLatinWord = (haystack: string, term: string): boolean => {
  if (!haystack || !term) return false;
  if (!isLatinToken(term)) return haystack.includes(term);
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(haystack);
};

/**
 * Splits a user message containing multiple questions into separate sub-questions.
 * Supports ?, Urdu ؟, numbered lists (1. / 1) / ①), multi-line questions, and multi-language clauses.
 */
export function extractSubQuestions(userMessage: string): string[] {
  const raw = (userMessage || '').trim();
  if (!raw) return [];

  // 1. Check for explicit numbered list items (e.g., "1) ... 2) ..." or "1. ... 2. ...")
  const numberedSplit = raw
    .split(/(?:^|\s+)(?:\d+[\)\.]|[①②③④⑤⑥⑦⑧⑨⑩])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);
  if (numberedSplit.length >= 2) {
    // Drop a short lead-in header like "Two questions:" or "I have 3 questions:"
    const filtered = numberedSplit.filter(
      (s, idx) => !(idx === 0 && s.length < 35 && /question|सवाल|கேள்வி|ప్రశ్న|প্রশ্ন|प्रश्न|ಪ್ರಶ್ನೆ|પ્રશ્ન|ചോദ്യം|ਸਵਾਲ|ପ୍ରଶ୍ନ|প্ৰশ্ন|سوال|sawaal/i.test(s) && s.endsWith(':'))
    );
    if (filtered.length >= 2) return filtered;
  }

  // 2. Check for multiple question marks (? or Arabic/Urdu ؟)
  const qMarkParts = raw
    .split(/(?<=[?؟])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);
  if (qMarkParts.length >= 2) {
    return qMarkParts;
  }

  // 3. Check for multiple non-empty lines
  const lineParts = raw
    .split(/\r?\n+/)
    .map((s) => s.replace(/^\s*(?:\d+[\)\.]|[-•*])\s*/, '').trim())
    .filter((s) => s.length >= 4);
  if (lineParts.length >= 2) {
    return lineParts;
  }

  // 4. Check for explicit multi-question connectors ("Also, ...", "And also ...", "और यह भी बताएं ...")
  const connectorParts = raw
    .split(/\s*(?:\.\s+|\s+)(?:also\s+(?:tell\s+me|what|how|where|when|who|can)|and\s+also\s+|secondly[,:\s]+|another\s+question[,:\s]+|और\s+साथ\s+ही\s+|மேலும்\s+|మరియు\s+కూడా\s+|ఇంకా\s+|అలాగే\s+|এবং\s+আরও\s+)\s*/i)
    .map((s) => s.trim())
    .filter((s) => s.length >= 8);
  if (connectorParts.length >= 2) {
    return connectorParts;
  }

  return [raw];
}

/**
 * Safely check if a query matches a multilingual synonym without short-substring false positives
 */
export function matchesMultilingualSynonym(
  cleanInput: string,
  queryWords: string[],
  synonym: string
): boolean {
  const syn = synonym.toLowerCase().trim();
  if (!syn) return false;

  // Multi-word phrase match (e.g. "ration card", "sewing machine", "post office", "old age")
  if (syn.includes(' ')) {
    return cleanInput.includes(syn);
  }

  // Non-Latin (Indic / Urdu script): Indian languages are inflected/agglutinative
  // (e.g. "கல்விக்கு" includes "கல்வி"), so allow word.includes(syn) when syn.length >= 2
  if (!isLatinToken(syn)) {
    if (syn.length < 2) return false;
    return queryWords.some((w) => w === syn || w.includes(syn)) || cleanInput.includes(syn);
  }

  // Latin token: require exact word match, or safe prefix match for words >= 5 chars
  // NEVER check syn.includes(word) which causes "in" to match "cooking"/"sewing"/"ration"!
  for (const word of queryWords) {
    if (STOP_WORDS.has(word)) continue;
    if (word === syn) return true;
    if (word.length >= 5 && syn.length >= 5 && (word.startsWith(syn) || syn.startsWith(word))) {
      return true;
    }
  }
  return false;
}

export class SchemeSearchService {
  private database: SchemeDatabaseRecord[] = SCHEMES_DATABASE;

  /**
   * Search database according to user request.
   * Supports voice transcripts, keyword searches, category filters, state filters, and strict relevance mode.
   */
  public search(
    userRequest: string,
    options?: {
      category?: string;
      state?: string;
      limit?: number;
      /** When true (used for AI grounding & chat scheme cards), returns [] unless query genuinely matches a scheme */
      strict?: boolean;
    }
  ): SchemeDatabaseRecord[] {
    const { category, state, limit = 12, strict = false } = options || {};

    if (!userRequest || userRequest.trim() === '') {
      if (strict) return [];
      let filtered = [...this.database];
      if (category && category !== 'All') {
        filtered = filtered.filter((s) => s.category.toLowerCase().includes(category.toLowerCase()));
      }
      if (state && state !== 'All') {
        filtered = filtered.filter(
          (s) => (s.state || '').toLowerCase().includes(state.toLowerCase()) || s.state === 'Central'
        );
      }
      return filtered.slice(0, limit);
    }

    const cleanInput = userRequest.trim().toLowerCase();
    const rawWords = cleanInput
      .replace(/[?,!.;:()"'“”‘’।؟،]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2);

    // Filter meaningful tokens (remove English stop words so they never inflate scores)
    const meaningfulWords = rawWords.filter((w) => !STOP_WORDS.has(w));

    // Expand search terms using safe multilingual synonym matching
    const expandedConcepts = new Set<string>();
    for (const [conceptKey, synList] of Object.entries(MULTILINGUAL_SEARCH_MAP)) {
      if (synList.some((syn) => matchesMultilingualSynonym(cleanInput, rawWords, syn))) {
        expandedConcepts.add(conceptKey);
      }
    }

    // In strict mode, if there are no meaningful words and no matched concepts, return empty immediately
    if (strict && meaningfulWords.length === 0 && expandedConcepts.size === 0) {
      return [];
    }

    const scored = this.database.map((scheme) => {
      let score = 0;
      let directMatches = 0;
      let hasSpecificTermMatch = false;
      let hasConceptMatch = false;

      const sName = scheme.scheme_name.toLowerCase();
      const sCat = scheme.category.toLowerCase();
      const sBenefit = scheme.main_benefit.toLowerCase();
      const sWho = scheme.who_is_it_for.toLowerCase();
      const sKeywords = (scheme.keywords || []).map((k) => k.toLowerCase());
      const sState = (scheme.state || '').toLowerCase();

      // Direct meaningful word matches (avoid stop words and generic everyday words in strict mode)
      for (const word of meaningfulWords) {
        const isIndic = !isLatinToken(word);
        if (!isIndic && word.length < 3) continue;
        if (strict && GENERIC_NON_SCHEME_WORDS.has(word)) continue;

        const nameHit = isIndic ? sName.includes(word) : matchesLatinWord(sName, word);
        const kwHit = sKeywords.some(
          (k) => k === word || (isIndic && word.includes(k)) || (!isIndic && word.length >= 4 && k === word)
        );

        if (nameHit) {
          score += 14;
          directMatches++;
          if (SPECIFIC_SCHEME_TERMS.has(word)) hasSpecificTermMatch = true;
        }
        if (kwHit) {
          score += 10;
          directMatches++;
          if (SPECIFIC_SCHEME_TERMS.has(word)) hasSpecificTermMatch = true;
        }
        if (!strict && word.length >= 4 && sBenefit.includes(word)) {
          score += 5;
        }
        if (!strict && word.length >= 4 && sWho.includes(word)) {
          score += 4;
        }
      }

      // Concept / Synonym matches using canonical database anchor terms (word-boundary safe!)
      for (const concept of expandedConcepts) {
        const anchors = CONCEPT_DB_ANCHORS[concept] || [concept];
        const strongAnchorHit = anchors.some(
          (a) => sKeywords.includes(a) || matchesLatinWord(sCat, a) || matchesLatinWord(sName, a)
        );
        const secondaryAnchorHit = anchors.some(
          (a) => matchesLatinWord(sBenefit, a) || matchesLatinWord(sWho, a)
        );

        if (strongAnchorHit) {
          score += 20;
          hasConceptMatch = true;
        } else if (secondaryAnchorHit) {
          score += 10;
          hasConceptMatch = true;
        }
      }

      // In strict mode, require either a multilingual concept match, a specific scheme term match,
      // or >= 2 direct meaningful matches in scheme name/keywords (eliminates single-word false positives!)
      if (strict && !hasConceptMatch && !hasSpecificTermMatch && directMatches < 2) {
        score = 0;
      }

      // Apply state/category/priority bonuses ONLY if the scheme actually matched the query (score > 0)
      if (score > 0) {
        if (state && state !== 'All') {
          if (sState.includes(state.toLowerCase())) score += 5;
          else if (sState === 'central') score += 2;
          else score -= 3;
        }

        if (category && category !== 'All') {
          if (sCat.includes(category.toLowerCase())) score += 8;
        }

        if (scheme.id <= 9 || !!scheme.slug_id) {
          score += 6;
        }
      }

      return { scheme, score };
    });

    const minThreshold = strict ? 18 : 5;
    const matches = scored
      .filter((item) => item.score >= minThreshold)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.scheme);

    if (matches.length === 0) {
      return strict ? [] : this.database.slice(0, limit);
    }

    return matches.slice(0, limit);
  }

  /**
   * Search relevant schemes independently for EACH sub-question and return deduplicated matches.
   * Ensures multi-question messages get verified grounding for every scheme asked about.
   */
  public searchForQuestions(
    questions: string[],
    options?: {
      limitPerQuestion?: number;
      maxTotal?: number;
      strict?: boolean;
    }
  ): SchemeDatabaseRecord[] {
    const { limitPerQuestion = 2, maxTotal = 5, strict = true } = options || {};
    const seenIds = new Set<number>();
    const combined: SchemeDatabaseRecord[] = [];

    for (const q of questions) {
      const hits = this.search(q, { limit: limitPerQuestion, strict });
      for (const scheme of hits) {
        if (!seenIds.has(scheme.id)) {
          seenIds.add(scheme.id);
          combined.push(scheme);
          if (combined.length >= maxTotal) return combined;
        }
      }
    }

    return combined;
  }

  public getById(id: number | string): SchemeDatabaseRecord | undefined {
    return this.database.find(
      (s) => s.slug_id === String(id) || s.id === Number(id) || String(s.id) === String(id)
    );
  }

  public getAll(): SchemeDatabaseRecord[] {
    return this.database;
  }

  public getCategories(): string[] {
    const catSet = new Set<string>();
    this.database.forEach((s) => {
      if (s.category) catSet.add(s.category);
    });
    return Array.from(catSet);
  }

  public generateVoiceSummary(scheme: SchemeDatabaseRecord, _langCode: LanguageCode = 'en'): string {
    return `${scheme.scheme_name}. For: ${scheme.who_is_it_for}. Main benefit: ${scheme.main_benefit}. How to apply: ${scheme.how_to_apply}.`;
  }
}

export const schemeSearchService = new SchemeSearchService();
