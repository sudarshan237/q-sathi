"use client";
import { useCallback, useEffect, useState } from "react";

export type Lang = "en" | "hi" | "kn";
export const LANGS: { code: Lang; label: string; speech: string }[] = [
  { code: "en", label: "English", speech: "en-IN" },
  { code: "hi", label: "हिन्दी", speech: "hi-IN" },
  { code: "kn", label: "ಕನ್ನಡ", speech: "kn-IN" },
];

const KEY = "qsathi_lang";
const EVT = "qsathi-lang";

const DICT: Record<Lang, Record<string, string>> = {
  en: {
    nav_get: "Get token", nav_find: "Find way", nav_tv: "TV", nav_sos: "SOS",
    getToken: "Get your OPD token",
    regHint: "Register for yourself or a family member who is coming today. Public screens show only the token number, never your name.",
    fullName: "Full name", age: "Age", getMy: "Get my token", getting: "Getting token...",
    noPhone: "Can't use a phone? Visit the Help Desk (Ground floor) and our staff will register you.",
    slipTitle: "Government Hospital OPD Slip", ahead: "patients ahead of you",
    wait: "Approx. wait (estimate)", min: "min", priority: "PRIORITY (senior citizen)", room: "Room",
    print: "Print slip", showWay: "Show me the way", track: "Track my turn",
    another: "Register another person", listen: "Listen",
    emTitle: "Any of these? Go to Emergency now. You don't need a token.",
    emBtn: "Show way to Emergency", emCall: "Call 108 (ambulance) or 112",
    emNote: "Only qualified medical staff decide how urgent a problem is. This app never decides for you.",
  },
  hi: {
    nav_get: "टोकन लें", nav_find: "रास्ता", nav_tv: "टीवी", nav_sos: "SOS",
    getToken: "अपना ओपीडी टोकन लें",
    regHint: "अपने लिए या आज आने वाले परिवार के सदस्य के लिए पंजीकरण करें। सार्वजनिक स्क्रीन पर केवल टोकन नंबर दिखता है, आपका नाम कभी नहीं।",
    fullName: "पूरा नाम", age: "उम्र", getMy: "मेरा टोकन लें", getting: "टोकन मिल रहा है...",
    noPhone: "फ़ोन नहीं चला सकते? हेल्प डेस्क (भूतल) पर जाएँ, हमारा स्टाफ आपका पंजीकरण करेगा।",
    slipTitle: "सरकारी अस्पताल ओपीडी पर्ची", ahead: "मरीज़ आपसे आगे हैं",
    wait: "अनुमानित प्रतीक्षा", min: "मिनट", priority: "प्राथमिकता (वरिष्ठ नागरिक)", room: "कमरा",
    print: "पर्ची प्रिंट करें", showWay: "रास्ता दिखाएँ", track: "मेरी बारी देखें",
    another: "दूसरे व्यक्ति का पंजीकरण", listen: "सुनें",
    emTitle: "इनमें से कुछ भी? अभी आपातकालीन विभाग जाएँ। टोकन की ज़रूरत नहीं।",
    emBtn: "आपातकालीन विभाग का रास्ता", emCall: "108 (एम्बुलेंस) या 112 पर कॉल करें",
    emNote: "समस्या कितनी गंभीर है, यह केवल योग्य चिकित्सा स्टाफ तय करता है। यह ऐप कभी तय नहीं करता।",
  },
  kn: {
    nav_get: "ಟೋಕನ್", nav_find: "ದಾರಿ", nav_tv: "ಟಿವಿ", nav_sos: "SOS",
    getToken: "ನಿಮ್ಮ ಓಪಿಡಿ ಟೋಕನ್ ಪಡೆಯಿರಿ",
    regHint: "ನಿಮಗಾಗಿ ಅಥವಾ ಇಂದು ಬರುತ್ತಿರುವ ಕುಟುಂಬದ ಸದಸ್ಯರಿಗಾಗಿ ನೋಂದಾಯಿಸಿ. ಸಾರ್ವಜನಿಕ ಪರದೆಗಳಲ್ಲಿ ಟೋಕನ್ ಸಂಖ್ಯೆ ಮಾತ್ರ ಕಾಣುತ್ತದೆ, ನಿಮ್ಮ ಹೆಸರು ಎಂದಿಗೂ ಕಾಣುವುದಿಲ್ಲ.",
    fullName: "ಪೂರ್ಣ ಹೆಸರು", age: "ವಯಸ್ಸು", getMy: "ನನ್ನ ಟೋಕನ್ ಪಡೆಯಿರಿ", getting: "ಟೋಕನ್ ಪಡೆಯಲಾಗುತ್ತಿದೆ...",
    noPhone: "ಫೋನ್ ಬಳಸಲು ಆಗುವುದಿಲ್ಲವೇ? ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ (ನೆಲ ಮಹಡಿ) ಹೋಗಿ, ನಮ್ಮ ಸಿಬ್ಬಂದಿ ನಿಮ್ಮನ್ನು ನೋಂದಾಯಿಸುತ್ತಾರೆ.",
    slipTitle: "ಸರ್ಕಾರಿ ಆಸ್ಪತ್ರೆ ಓಪಿಡಿ ಚೀಟಿ", ahead: "ರೋಗಿಗಳು ನಿಮಗಿಂತ ಮುಂದಿದ್ದಾರೆ",
    wait: "ಅಂದಾಜು ಕಾಯುವ ಸಮಯ", min: "ನಿಮಿಷ", priority: "ಆದ್ಯತೆ (ಹಿರಿಯ ನಾಗರಿಕ)", room: "ಕೊಠಡಿ",
    print: "ಚೀಟಿ ಮುದ್ರಿಸಿ", showWay: "ದಾರಿ ತೋರಿಸಿ", track: "ನನ್ನ ಸರದಿ ನೋಡಿ",
    another: "ಇನ್ನೊಬ್ಬರನ್ನು ನೋಂದಾಯಿಸಿ", listen: "ಕೇಳಿ",
    emTitle: "ಇವುಗಳಲ್ಲಿ ಯಾವುದಾದರೂ ಇದೆಯೇ? ಈಗಲೇ ತುರ್ತು ವಿಭಾಗಕ್ಕೆ ಹೋಗಿ. ಟೋಕನ್ ಬೇಕಿಲ್ಲ.",
    emBtn: "ತುರ್ತು ವಿಭಾಗದ ದಾರಿ", emCall: "108 (ಆಂಬ್ಯುಲೆನ್ಸ್) ಅಥವಾ 112 ಗೆ ಕರೆ ಮಾಡಿ",
    emNote: "ಸಮಸ್ಯೆ ಎಷ್ಟು ಗಂಭೀರ ಎಂಬುದನ್ನು ಅರ್ಹ ವೈದ್ಯಕೀಯ ಸಿಬ್ಬಂದಿ ಮಾತ್ರ ನಿರ್ಧರಿಸುತ್ತಾರೆ. ಈ ಆ್ಯಪ್ ಎಂದಿಗೂ ನಿರ್ಧರಿಸುವುದಿಲ್ಲ.",
  },
};

export const SIGNS: Record<Lang, string[]> = {
  en: ["Chest pain", "Trouble breathing", "Heavy bleeding", "Fainting or not waking up",
    "Sudden weakness or a drooping face", "Serious injury",
    "Pregnant woman bleeding or in severe pain", "A child who is very unwell"],
  hi: ["सीने में दर्द", "साँस लेने में तकलीफ़", "बहुत ज़्यादा खून बहना", "बेहोशी या जगाने पर न उठना",
    "अचानक कमज़ोरी या चेहरे का टेढ़ा पड़ना", "गंभीर चोट",
    "गर्भवती महिला को खून आना या तेज़ दर्द", "बहुत बीमार बच्चा"],
  kn: ["ಎದೆ ನೋವು", "ಉಸಿರಾಡಲು ತೊಂದರೆ", "ಹೆಚ್ಚು ರಕ್ತಸ್ರಾವ", "ಮೂರ್ಛೆ ಅಥವಾ ಎಬ್ಬಿಸಿದರೂ ಏಳದಿರುವುದು",
    "ಹಠಾತ್ ದೌರ್ಬಲ್ಯ ಅಥವಾ ಮುಖ ವಾಲುವುದು", "ಗಂಭೀರ ಗಾಯ",
    "ಗರ್ಭಿಣಿಗೆ ರಕ್ತಸ್ರಾವ ಅಥವಾ ತೀವ್ರ ನೋವು", "ತುಂಬಾ ಅಸ್ವಸ್ಥ ಮಗು"],
};

export const FLOORS: Record<Lang, string[]> = {
  en: ["Ground floor", "Floor 1", "Floor 2"],
  hi: ["भूतल", "पहली मंज़िल", "दूसरी मंज़िल"],
  kn: ["ನೆಲ ಮಹಡಿ", "ಮೊದಲ ಮಹಡಿ", "ಎರಡನೇ ಮಹಡಿ"],
};

const DEPT: Record<string, { hi: string; kn: string }> = {
  "General Medicine": { hi: "सामान्य चिकित्सा", kn: "ಸಾಮಾನ್ಯ ವೈದ್ಯಕೀಯ" },
  "Pediatrics": { hi: "बाल रोग", kn: "ಮಕ್ಕಳ ವಿಭಾಗ" },
  "Orthopedics": { hi: "हड्डी रोग", kn: "ಮೂಳೆ ವಿಭಾಗ" },
  "Dental": { hi: "दंत चिकित्सा", kn: "ದಂತ ವಿಭಾಗ" },
  "Gynecology & Maternity": { hi: "स्त्री रोग एवं प्रसूति", kn: "ಸ್ತ್ರೀರೋಗ ಮತ್ತು ಪ್ರಸೂತಿ" },
  "ENT": { hi: "कान, नाक, गला (ईएनटी)", kn: "ಕಿವಿ, ಮೂಗು, ಗಂಟಲು (ಇಎನ್‌ಟಿ)" },
  "Ophthalmology": { hi: "नेत्र रोग", kn: "ಕಣ್ಣಿನ ವಿಭಾಗ" },
  "Cardiology": { hi: "हृदय रोग", kn: "ಹೃದಯ ವಿಭಾಗ" },
  "Dermatology": { hi: "त्वचा रोग", kn: "ಚರ್ಮ ವಿಭಾಗ" },
};

export function dname(lang: Lang, name: string): string {
  if (lang === "en") return name;
  return DEPT[name]?.[lang] ?? name;
}

export function useLang() {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const read = () => {
      try {
        const v = localStorage.getItem(KEY) as Lang | null;
        if (v && DICT[v]) setLangState(v);
      } catch {
        /* storage unavailable */
      }
    };
    read();
    window.addEventListener(EVT, read);
    return () => window.removeEventListener(EVT, read);
  }, []);

  const setLang = useCallback((l: Lang) => {
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(EVT));
  }, []);

  const t = useCallback((k: string) => DICT[lang][k] ?? DICT.en[k] ?? k, [lang]);
  return { lang, setLang, t };
}