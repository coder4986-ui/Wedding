/**
 * Lightweight offline English -> Hindi (Devanagari) translator & phonetic transliterator
 * for Indian wedding names, honorifics, venues, relations, and dates.
 */

const EXACT_PHRASES = [
  ['request your gracious presence at the auspicious wedding of', 'के पावन परिणय उत्सव में सपरिवार पधारने का स्नेहभरा आमंत्रण देते हैं'],
  ['requests your gracious presence at the wedding of', 'के शुभ विवाह में पधारने का सादर निमंत्रण देते हैं'],
  ['cordially invite you to grace the auspicious wedding of', 'के शुभ विवाह उत्सव में पधारने का हार्दिक आमंत्रण'],
  ['wedding & tilak enquiries', 'विवाह एवं तिलक संपर्क'],
  ['hospitality & travel', 'आतिथ्य एवं यात्रा संपर्क'],
  ['primary family contact', 'प्रमुख पारिवारिक संपर्क'],
  ['family contact', 'पारिवारिक संपर्क'],
  ['baraat', 'बारात'],
  ['pheras', 'फेरे'],
  ['onwards', 'से']
];

const WORD_DICT = {
  // Honorifics & relations
  shri: 'श्री',
  shree: 'श्री',
  sri: 'श्री',
  smt: 'श्रीमती',
  mrs: 'श्रीमती',
  mr: 'श्री',
  ms: 'सुश्री',
  miss: 'कुमारी',
  km: 'कुमारी',
  dr: 'डॉ.',
  lt: 'स्वर्गीय',
  late: 'स्वर्गीय',
  's/o': 'सुपुत्र',
  'd/o': 'सुपुत्री',
  'w/o': 'धर्मपत्नी',
  son: 'सुपुत्र',
  daughter: 'सुपुत्री',
  her: 'उनकी',
  his: 'उनके',
  and: 'एवं',
  with: 'संग',
  of: 'के',
  at: '',
  in: 'में',
  the: '',
  am: 'प्रातः',
  pm: 'सायं',
  // Common venues & places
  reotipur: 'रेवतीपुर',
  reotipu: 'रेवतीपुर',
  ghazipur: 'गाज़ीपुर',
  gazipur: 'गाज़ीपुर',
  varanasi: 'वाराणसी',
  banaras: 'बनारस',
  lucknow: 'लखनऊ',
  delhi: 'दिल्ली',
  jaipur: 'जयपुर',
  mumbai: 'मुंबई',
  patna: 'पटना',
  allahabad: 'प्रयागराज',
  prayagraj: 'प्रयागराज',
  ayodhya: 'अयोध्या',
  gorakhpur: 'गोरखपुर',
  kanpur: 'कानपुर',
  noida: 'नोएडा',
  village: 'ग्राम',
  post: 'पोस्ट',
  dist: 'जिला',
  district: 'जिला',
  uttar: 'उत्तर',
  pradesh: 'प्रदेश',
  lawn: 'लॉन',
  main: 'मुख्य',
  poolside: 'पूलसाइड',
  courtyard: 'आँगन',
  palace: 'पैलेस',
  garden: 'गार्डन',
  gardens: 'गार्डन',
  resort: 'रिसॉर्ट',
  hotel: 'होटल',
  hall: 'हॉल',
  bhawan: 'भवन',
  bhavan: 'भवन',
  mandap: 'मंडप',
  house: 'निवास',
  niwas: 'निवास',
  road: 'रोड',
  marg: 'मार्ग',
  nagar: 'नगर',
  pur: 'पुर',
  city: 'शहर',
  venue: 'स्थल',
  grounds: 'परिसर',
  moment: 'मधुर पल',
  // Common Indian names & surnames
  rakesh: 'राकेश',
  preeti: 'प्रीति',
  priti: 'प्रीति',
  rai: 'राय',
  roy: 'रॉय',
  praveen: 'प्रवीण',
  naveen: 'नवीन',
  vivek: 'विवेक',
  tanya: 'तान्या',
  ramesh: 'रमेश',
  kamla: 'कमला',
  kamala: 'कमला',
  meera: 'मीरा',
  sunita: 'सुनीता',
  anil: 'अनिल',
  sunil: 'सुनील',
  rajesh: 'राजेश',
  suresh: 'सुरेश',
  mahesh: 'महेश',
  dinesh: 'दिनेश',
  mukesh: 'मुकेश',
  rohit: 'रोहित',
  karan: 'करण',
  rahul: 'राहुल',
  ananya: 'अनन्या',
  kavya: 'काव्या',
  priya: 'प्रिया',
  neha: 'नेहा',
  pooja: 'पूजा',
  puja: 'पूजा',
  anjali: 'अंजलि',
  sharma: 'शर्मा',
  verma: 'वर्मा',
  kapoor: 'कपूर',
  singh: 'सिंह',
  kumar: 'कुमार',
  kumari: 'कुमारी',
  devi: 'देवी',
  gupta: 'गुप्ता',
  mishra: 'मिश्रा',
  tiwari: 'तिवारी',
  pandey: 'पांडेय',
  tripathi: 'त्रिपाठी',
  shukla: 'शुक्ला',
  dubey: 'दुबे',
  upadhyay: 'उपाध्याय',
  chauhan: 'चौहान',
  yadav: 'यादव',
  patel: 'पटेल',
  agrawal: 'अग्रवाल',
  agarwal: 'अग्रवाल',
  joshi: 'जोशी',
  // Days & months
  january: 'जनवरी',
  jan: 'जनवरी',
  february: 'फ़रवरी',
  feb: 'फ़रवरी',
  march: 'मार्च',
  mar: 'मार्च',
  april: 'अप्रैल',
  apr: 'अप्रैल',
  may: 'मई',
  june: 'जून',
  jun: 'जून',
  july: 'जुलाई',
  jul: 'जुलाई',
  august: 'अगस्त',
  aug: 'अगस्त',
  september: 'सितंबर',
  sep: 'सितंबर',
  october: 'अक्टूबर',
  oct: 'अक्टूबर',
  november: 'नवंबर',
  nov: 'नवंबर',
  december: 'दिसंबर',
  dec: 'दिसंबर',
  monday: 'सोमवार',
  tuesday: 'मंगलवार',
  wednesday: 'बुधवार',
  thursday: 'गुरुवार',
  friday: 'शुक्रवार',
  saturday: 'शनिवार',
  sunday: 'रविवार'
};

const CONSONANTS = [
  ['ksh', 'क्ष'],
  ['chh', 'छ'],
  ['gy', 'ज्ञ'],
  ['kh', 'ख'],
  ['gh', 'घ'],
  ['ch', 'च'],
  ['jh', 'झ'],
  ['th', 'थ'],
  ['dh', 'ध'],
  ['ph', 'फ'],
  ['bh', 'भ'],
  ['sh', 'श'],
  ['ng', 'ंग'],
  ['k', 'क'],
  ['q', 'क'],
  ['g', 'ग'],
  ['j', 'ज'],
  ['z', 'ज़'],
  ['t', 'त'],
  ['d', 'द'],
  ['n', 'न'],
  ['p', 'प'],
  ['f', 'फ़'],
  ['b', 'ब'],
  ['m', 'म'],
  ['y', 'य'],
  ['r', 'र'],
  ['l', 'ल'],
  ['v', 'व'],
  ['w', 'व'],
  ['s', 'स'],
  ['h', 'ह'],
  ['c', 'क'],
  ['x', 'क्स']
];

const VOWELS = [
  ['aa', 'आ', 'ा'],
  ['ee', 'ई', 'ी'],
  ['ii', 'ई', 'ी'],
  ['oo', 'ऊ', 'ू'],
  ['uu', 'ऊ', 'ू'],
  ['ai', 'ऐ', 'ै'],
  ['ae', 'ए', 'े'],
  ['au', 'औ', 'ौ'],
  ['ou', 'औ', 'ौ'],
  ['a', 'अ', ''],
  ['i', 'इ', 'ि'],
  ['u', 'उ', 'ु'],
  ['e', 'ए', 'े'],
  ['o', 'ओ', 'ो']
];

function phoneticWordToHindi(rawWord) {
  const lower = rawWord.toLowerCase();
  if (!/^[a-z]+$/.test(lower)) return rawWord;
  if (WORD_DICT[lower] !== undefined) return WORD_DICT[lower];

  let i = 0;
  let out = '';
  let prevWasConsonant = false;

  while (i < lower.length) {
    // Check vowel match first
    let matchedVowel = null;
    for (const [pat, indep, matra] of VOWELS) {
      if (lower.startsWith(pat, i)) {
        matchedVowel = { pat, indep, matra };
        break;
      }
    }

    if (matchedVowel) {
      if (prevWasConsonant) {
        // Final 'a' in names like Meera/Sunita/Sharma becomes 'आ' matra if word ends in 'a' and length > 3
        if (
          matchedVowel.pat === 'a' &&
          i + 1 === lower.length &&
          lower.length > 3
        ) {
          out += 'ा';
        } else {
          out += matchedVowel.matra;
        }
      } else {
        out += matchedVowel.indep;
      }
      i += matchedVowel.pat.length;
      prevWasConsonant = false;
      continue;
    }

    // Check consonant match
    let matchedCons = null;
    for (const [pat, dev] of CONSONANTS) {
      if (lower.startsWith(pat, i)) {
        matchedCons = { pat, dev };
        break;
      }
    }

    if (matchedCons) {
      // Handle nasal 'n' before consonant (e.g., ananya, sangeet, sandhya) -> anusvara
      const nextIdx = i + matchedCons.pat.length;
      if (
        prevWasConsonant &&
        matchedCons.pat === 'n' &&
        nextIdx < lower.length &&
        !'aeiouy'.includes(lower[nextIdx])
      ) {
        out += 'ं';
        i = nextIdx;
        prevWasConsonant = true;
        continue;
      }

      if (prevWasConsonant && i > 0 && nextIdx < lower.length) {
        // Check if followed by consonant (conjunct halant) when not first char
        const nextIsVowel = 'aeiou'.includes(lower[nextIdx]);
        if (!nextIsVowel && matchedCons.pat !== 'r') {
          out += matchedCons.dev;
        } else {
          out += matchedCons.dev;
        }
      } else {
        out += matchedCons.dev;
      }

      // If previous was consonant and current is consonant in middle of cluster (like 'pr' -> 'प्र')
      if (prevWasConsonant && matchedCons.pat === 'r' && out.length >= 2) {
        out = out.slice(0, -1) + '्र';
      }

      i = nextIdx;
      prevWasConsonant = true;
      continue;
    }

    out += lower[i];
    i += 1;
    prevWasConsonant = false;
  }

  return out;
}

export function toHindiText(text) {
  if (!text || typeof text !== 'string') return text;
  // Already contains Devanagari characters -> keep as-is
  if (/[\u0900-\u097F]/.test(text)) return text;

  let working = text;
  // Replace known multi-word phrases case-insensitively
  for (const [eng, hi] of EXACT_PHRASES) {
    const re = new RegExp(eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    working = working.replace(re, hi);
  }

  // Strip honorific dots and ordinal suffixes on numbers like 4th -> 4, 21st -> 21
  working = working.replace(/\b(Smt|Shri|Shree|Sri|Mr|Mrs|Lt)\./gi, '$1');
  working = working.replace(/\b(\d+)(st|nd|rd|th)\b/gi, '$1');

  // Tokenize preserving whitespace and punctuation
  const tokens = working.split(/(\s+|[.,()[\]:;|/&-])/);
  const converted = tokens.map((tok) => {
    if (!tok) return tok;
    if (/^[a-zA-Z/]+$/.test(tok)) {
      const lower = tok.toLowerCase();
      if (WORD_DICT[lower] !== undefined) return WORD_DICT[lower];
      return phoneticWordToHindi(tok);
    }
    return tok;
  });

  return converted.join('').replace(/\s{2,}/g, ' ').trim();
}
