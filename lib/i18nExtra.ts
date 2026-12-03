import { FLOORS, type Lang } from "@/lib/i18n";
import { ROOMS } from "@/lib/hospital";

type Dict = Record<string, string>;

export const EXTRA: Record<Lang, Dict> = {
  en: {
    greet_m: "Good morning", greet_a: "Good afternoon", greet_e: "Good evening",
    heroTag: "Government Hospital OPD", h1a: "Skip the crowd.", h1b: "Get your token on your phone.",
    heroSub: "Register, watch your turn live and find the right room. No phone? Our Help Desk will register you.",
    heroBtn: "Get my token →", how: "How it works",
    s1t: "1. Register", s1d: "Enter name, age and department. It takes one minute.",
    s2t: "2. Track your turn", s2d: "See how many people are ahead of you.",
    s3t: "3. Go when called", s3d: "Follow the map to your room.",
    tile_token: "Get a token", tile_track: "Track my turn", tile_find: "Find my way",
    tile_tv: "Waiting hall TV", tile_sos: "Emergency SOS",
    trackTitle: "Track your token", trackHint: "Enter the token on your slip (for example G-001)",
    trackPh: "Token e.g. G-001", check: "Check", notFound: "No token found for today.",
    statusWord: "Status", yourTurn: "Your turn. Please go to",
    live: "Live department status", waiting: "waiting", nowServing: "Now serving", deptWord: "Departments",
    staffTitle: "Hospital staff", staffNote: "These pages need a staff sign-in.",
    st_help: "Help Desk / Reception", st_doc: "Doctor console", st_admin: "Admin",
    st_waiting: "Waiting", st_called: "Called", st_in_consultation: "In consultation",
    st_completed: "Completed", st_no_show: "Absent (see reception)", st_cancelled: "Cancelled",
    findTitle: "Find your way", searchPh: "Search a department or place",
    lost: "I'm lost, take me to the Help Desk", doctors: "Doctors",
    fictional: "Fictional demo doctors and timings.", schematic: "Schematic demo plan, not to scale.",
    sosTitle: "Emergency", sosCall: "Life-threatening emergency? Call now:", sosAmb: "108 Ambulance",
    sosAlert: "Alert the hospital help desk", sosWhere: "Where are you?", sosWhat: "What is happening? (optional)",
    sosNotePh: "Example: elderly person fainted", sosSend: "SEND SOS ALERT", sosSending: "Sending...",
    sosSent: "Alert sent to the Help Desk",
    sosSentNote: "Stay where you are if it is safe. Staff will respond. Emergency / Casualty is on the Ground floor.",
    sosWay: "Show me the way to Emergency",
    sosDisc: "This is a college-project prototype. The help desk may not be watching this screen, so always call 108 or 112 first in a real emergency.",
    tvNow: "Now Serving", tvNext: "Next", tvNone: "none", tvLost: "Connection lost. Retrying...",
    tvPriority: "Priority: senior citizens (60+), pregnant women, differently-abled patients",
    extra_ER: "Open 24 hours. Ambulances use a separate side entrance. In a life-threatening emergency call 108 or 112.",
    extra_HD: "Staff can register you, print your token and guide you.",
    extra_WH: "Watch the TV for your token.",
    tmplG: "From the main entrance walk straight along the corridor. {p} is the {o} door on your {s}.",
    tmplU: "Take the lift or stairs next to the main entrance up to {f}. {p} is the {o} door on your {s}.",
  },
  hi: {
    greet_m: "सुप्रभात", greet_a: "नमस्कार", greet_e: "शुभ संध्या",
    heroTag: "सरकारी अस्पताल ओपीडी", h1a: "भीड़ से बचें।", h1b: "अपने फ़ोन पर टोकन पाएँ।",
    heroSub: "पंजीकरण करें, अपनी बारी लाइव देखें और सही कमरा ढूँढें। फ़ोन नहीं है? हमारा हेल्प डेस्क आपका पंजीकरण करेगा।",
    heroBtn: "मेरा टोकन लें →", how: "यह कैसे काम करता है",
    s1t: "1. पंजीकरण", s1d: "नाम, उम्र और विभाग भरें। एक मिनट लगता है।",
    s2t: "2. अपनी बारी देखें", s2d: "देखें आपके आगे कितने लोग हैं।",
    s3t: "3. बुलाने पर जाएँ", s3d: "नक्शे से अपने कमरे तक पहुँचें।",
    tile_token: "टोकन लें", tile_track: "मेरी बारी देखें", tile_find: "रास्ता खोजें",
    tile_tv: "प्रतीक्षा कक्ष टीवी", tile_sos: "आपातकालीन SOS",
    trackTitle: "अपना टोकन देखें", trackHint: "पर्ची पर लिखा टोकन दर्ज करें (जैसे G-001)",
    trackPh: "टोकन जैसे G-001", check: "देखें", notFound: "आज का कोई टोकन नहीं मिला।",
    statusWord: "स्थिति", yourTurn: "आपकी बारी है। कृपया यहाँ जाएँ:",
    live: "विभागवार लाइव स्थिति", waiting: "प्रतीक्षा में", nowServing: "अभी बुलाया जा रहा है", deptWord: "विभाग",
    staffTitle: "अस्पताल स्टाफ", staffNote: "इन पेजों के लिए स्टाफ साइन-इन चाहिए।",
    st_help: "हेल्प डेस्क / रिसेप्शन", st_doc: "डॉक्टर कंसोल", st_admin: "एडमिन",
    st_waiting: "प्रतीक्षा में", st_called: "बुलाया गया", st_in_consultation: "परामर्श जारी",
    st_completed: "पूर्ण", st_no_show: "अनुपस्थित (रिसेप्शन पर संपर्क करें)", st_cancelled: "रद्द",
    findTitle: "अपना रास्ता खोजें", searchPh: "विभाग या स्थान खोजें",
    lost: "मैं खो गया हूँ, मुझे हेल्प डेस्क ले चलें", doctors: "डॉक्टर",
    fictional: "काल्पनिक डेमो डॉक्टर और समय।", schematic: "योजनाबद्ध डेमो नक्शा, पैमाने के अनुसार नहीं।",
    sosTitle: "आपातकाल", sosCall: "जानलेवा आपात स्थिति? अभी कॉल करें:", sosAmb: "108 एम्बुलेंस",
    sosAlert: "अस्पताल के हेल्प डेस्क को सूचित करें", sosWhere: "आप कहाँ हैं?", sosWhat: "क्या हो रहा है? (वैकल्पिक)",
    sosNotePh: "उदाहरण: बुज़ुर्ग व्यक्ति बेहोश हो गए", sosSend: "SOS अलर्ट भेजें", sosSending: "भेजा जा रहा है...",
    sosSent: "हेल्प डेस्क को अलर्ट भेज दिया गया",
    sosSentNote: "यदि सुरक्षित हो तो वहीं रहें। स्टाफ आएगा। आपातकालीन विभाग भूतल पर है।",
    sosWay: "आपातकालीन विभाग का रास्ता दिखाएँ",
    sosDisc: "यह कॉलेज प्रोजेक्ट का प्रोटोटाइप है। हेल्प डेस्क इस स्क्रीन को नहीं देख रहा हो सकता है, इसलिए असली आपात स्थिति में पहले 108 या 112 पर कॉल करें।",
    tvNow: "अभी बुलाया जा रहा है", tvNext: "अगला", tvNone: "कोई नहीं", tvLost: "कनेक्शन टूट गया। दोबारा कोशिश हो रही है...",
    tvPriority: "प्राथमिकता: वरिष्ठ नागरिक (60+), गर्भवती महिलाएँ, दिव्यांग मरीज़",
    extra_ER: "चौबीसों घंटे खुला। एम्बुलेंस के लिए अलग साइड गेट है। जानलेवा आपात स्थिति में 108 या 112 पर कॉल करें।",
    extra_HD: "स्टाफ आपका पंजीकरण करेगा, टोकन प्रिंट करेगा और रास्ता बताएगा।",
    extra_WH: "अपने टोकन के लिए टीवी देखें।",
    tmplG: "मुख्य प्रवेश से गलियारे में सीधे चलें। {s} ओर {o} दरवाज़ा {p} है।",
    tmplU: "मुख्य प्रवेश के पास लिफ़्ट या सीढ़ियों से ऊपर जाएँ ({f})। {s} ओर {o} दरवाज़ा {p} है।",
  },
  kn: {
    greet_m: "ಶುಭೋದಯ", greet_a: "ಶುಭ ಮಧ್ಯಾಹ್ನ", greet_e: "ಶುಭ ಸಂಜೆ",
    heroTag: "ಸರ್ಕಾರಿ ಆಸ್ಪತ್ರೆ ಓಪಿಡಿ", h1a: "ಜನಸಂದಣಿ ತಪ್ಪಿಸಿ.", h1b: "ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲೇ ಟೋಕನ್ ಪಡೆಯಿರಿ.",
    heroSub: "ನೋಂದಾಯಿಸಿ, ನಿಮ್ಮ ಸರದಿಯನ್ನು ಲೈವ್ ನೋಡಿ ಮತ್ತು ಸರಿಯಾದ ಕೊಠಡಿ ಹುಡುಕಿ. ಫೋನ್ ಇಲ್ಲವೇ? ನಮ್ಮ ಸಹಾಯ ಕೇಂದ್ರ ನಿಮ್ಮನ್ನು ನೋಂದಾಯಿಸುತ್ತದೆ.",
    heroBtn: "ನನ್ನ ಟೋಕನ್ ಪಡೆಯಿರಿ →", how: "ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    s1t: "1. ನೋಂದಣಿ", s1d: "ಹೆಸರು, ವಯಸ್ಸು ಮತ್ತು ವಿಭಾಗ ತುಂಬಿ. ಒಂದು ನಿಮಿಷ ಸಾಕು.",
    s2t: "2. ಸರದಿ ನೋಡಿ", s2d: "ನಿಮ್ಮ ಮುಂದೆ ಎಷ್ಟು ಜನ ಇದ್ದಾರೆ ನೋಡಿ.",
    s3t: "3. ಕರೆದಾಗ ಹೋಗಿ", s3d: "ನಕ್ಷೆ ಅನುಸರಿಸಿ ನಿಮ್ಮ ಕೊಠಡಿಗೆ ಹೋಗಿ.",
    tile_token: "ಟೋಕನ್ ಪಡೆಯಿರಿ", tile_track: "ನನ್ನ ಸರದಿ", tile_find: "ದಾರಿ ಹುಡುಕಿ",
    tile_tv: "ಕಾಯುವ ಕೊಠಡಿ ಟಿವಿ", tile_sos: "ತುರ್ತು SOS",
    trackTitle: "ನಿಮ್ಮ ಟೋಕನ್ ಪರಿಶೀಲಿಸಿ", trackHint: "ಚೀಟಿಯಲ್ಲಿರುವ ಟೋಕನ್ ನಮೂದಿಸಿ (ಉದಾ: G-001)",
    trackPh: "ಟೋಕನ್ ಉದಾ: G-001", check: "ನೋಡಿ", notFound: "ಇಂದಿನ ಟೋಕನ್ ಕಂಡುಬಂದಿಲ್ಲ.",
    statusWord: "ಸ್ಥಿತಿ", yourTurn: "ನಿಮ್ಮ ಸರದಿ ಬಂದಿದೆ. ದಯವಿಟ್ಟು ಇಲ್ಲಿಗೆ ಹೋಗಿ:",
    live: "ವಿಭಾಗವಾರು ಲೈವ್ ಸ್ಥಿತಿ", waiting: "ಕಾಯುತ್ತಿದ್ದಾರೆ", nowServing: "ಈಗ ಕರೆಯಲಾಗುತ್ತಿದೆ", deptWord: "ವಿಭಾಗಗಳು",
    staffTitle: "ಆಸ್ಪತ್ರೆ ಸಿಬ್ಬಂದಿ", staffNote: "ಈ ಪುಟಗಳಿಗೆ ಸಿಬ್ಬಂದಿ ಸೈನ್-ಇನ್ ಬೇಕು.",
    st_help: "ಸಹಾಯ ಕೇಂದ್ರ / ಸ್ವಾಗತ", st_doc: "ವೈದ್ಯರ ಕನ್ಸೋಲ್", st_admin: "ಅಡ್ಮಿನ್",
    st_waiting: "ಕಾಯುತ್ತಿದೆ", st_called: "ಕರೆಯಲಾಗಿದೆ", st_in_consultation: "ಪರೀಕ್ಷೆ ನಡೆಯುತ್ತಿದೆ",
    st_completed: "ಪೂರ್ಣ", st_no_show: "ಗೈರುಹಾಜರು (ಸ್ವಾಗತದಲ್ಲಿ ಸಂಪರ್ಕಿಸಿ)", st_cancelled: "ರದ್ದು",
    findTitle: "ನಿಮ್ಮ ದಾರಿ ಹುಡುಕಿ", searchPh: "ವಿಭಾಗ ಅಥವಾ ಸ್ಥಳ ಹುಡುಕಿ",
    lost: "ನಾನು ದಾರಿ ತಪ್ಪಿದ್ದೇನೆ, ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಕರೆದೊಯ್ಯಿರಿ", doctors: "ವೈದ್ಯರು",
    fictional: "ಕಾಲ್ಪನಿಕ ಡೆಮೊ ವೈದ್ಯರು ಮತ್ತು ಸಮಯ.", schematic: "ಯೋಜನಾ ಡೆಮೊ ನಕ್ಷೆ, ಅಳತೆಗೆ ತಕ್ಕಂತೆ ಅಲ್ಲ.",
    sosTitle: "ತುರ್ತು ಪರಿಸ್ಥಿತಿ", sosCall: "ಜೀವಕ್ಕೆ ಅಪಾಯವೇ? ಈಗಲೇ ಕರೆ ಮಾಡಿ:", sosAmb: "108 ಆಂಬ್ಯುಲೆನ್ಸ್",
    sosAlert: "ಆಸ್ಪತ್ರೆಯ ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಿ", sosWhere: "ನೀವು ಎಲ್ಲಿದ್ದೀರಿ?", sosWhat: "ಏನಾಗುತ್ತಿದೆ? (ಐಚ್ಛಿಕ)",
    sosNotePh: "ಉದಾಹರಣೆ: ಹಿರಿಯರು ಮೂರ್ಛೆ ಹೋದರು", sosSend: "SOS ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಿ", sosSending: "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...",
    sosSent: "ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಲಾಗಿದೆ",
    sosSentNote: "ಸುರಕ್ಷಿತವಾಗಿದ್ದರೆ ಇದ್ದಲ್ಲೇ ಇರಿ. ಸಿಬ್ಬಂದಿ ಬರುತ್ತಾರೆ. ತುರ್ತು ವಿಭಾಗ ನೆಲ ಮಹಡಿಯಲ್ಲಿದೆ.",
    sosWay: "ತುರ್ತು ವಿಭಾಗದ ದಾರಿ ತೋರಿಸಿ",
    sosDisc: "ಇದು ಕಾಲೇಜು ಪ್ರಾಜೆಕ್ಟ್ ಪ್ರೋಟೋಟೈಪ್. ಸಹಾಯ ಕೇಂದ್ರ ಈ ಪರದೆಯನ್ನು ನೋಡುತ್ತಿಲ್ಲದಿರಬಹುದು, ನಿಜವಾದ ತುರ್ತು ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ ಮೊದಲು 108 ಅಥವಾ 112 ಗೆ ಕರೆ ಮಾಡಿ.",
    tvNow: "ಈಗ ಕರೆಯಲಾಗುತ್ತಿದೆ", tvNext: "ಮುಂದೆ", tvNone: "ಯಾರೂ ಇಲ್ಲ", tvLost: "ಸಂಪರ್ಕ ಕಡಿತಗೊಂಡಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲಾಗುತ್ತಿದೆ...",
    tvPriority: "ಆದ್ಯತೆ: ಹಿರಿಯ ನಾಗರಿಕರು (60+), ಗರ್ಭಿಣಿಯರು, ವಿಶೇಷಚೇತನ ರೋಗಿಗಳು",
    extra_ER: "ದಿನದ 24 ಗಂಟೆಯೂ ತೆರೆದಿರುತ್ತದೆ. ಆಂಬ್ಯುಲೆನ್ಸ್‌ಗೆ ಪ್ರತ್ಯೇಕ ಬದಿಯ ಪ್ರವೇಶವಿದೆ. ಜೀವಕ್ಕೆ ಅಪಾಯವಿದ್ದರೆ 108 ಅಥವಾ 112 ಗೆ ಕರೆ ಮಾಡಿ.",
    extra_HD: "ಸಿಬ್ಬಂದಿ ನಿಮ್ಮನ್ನು ನೋಂದಾಯಿಸಿ, ಟೋಕನ್ ಮುದ್ರಿಸಿ, ದಾರಿ ತೋರಿಸುತ್ತಾರೆ.",
    extra_WH: "ನಿಮ್ಮ ಟೋಕನ್‌ಗಾಗಿ ಟಿವಿ ನೋಡಿ.",
    tmplG: "ಮುಖ್ಯ ಪ್ರವೇಶದಿಂದ ಕಾರಿಡಾರ್‌ನಲ್ಲಿ ನೇರವಾಗಿ ನಡೆಯಿರಿ. ನಿಮ್ಮ {s} {o} ಬಾಗಿಲು {p}.",
    tmplU: "ಮುಖ್ಯ ಪ್ರವೇಶದ ಬಳಿಯ ಲಿಫ್ಟ್ ಅಥವಾ ಮೆಟ್ಟಿಲುಗಳಿಂದ ಮೇಲೆ ಹೋಗಿ ({f}). ನಿಮ್ಮ {s} {o} ಬಾಗಿಲು {p}.",
  },
};

export const PLACE_NAMES: Record<Lang, Record<string, string>> = {
  en: { HD: "Help Desk & Registration", ER: "Emergency / Casualty", PH: "Pharmacy", LAB: "Lab & X-ray", WH: "Waiting Hall (TV display)" },
  hi: { HD: "हेल्प डेस्क और पंजीकरण", ER: "आपातकालीन / कैज़ुअल्टी", PH: "दवा की दुकान (फ़ार्मेसी)", LAB: "प्रयोगशाला और एक्स-रे", WH: "प्रतीक्षा कक्ष (टीवी स्क्रीन)" },
  kn: { HD: "ಸಹಾಯ ಕೇಂದ್ರ ಮತ್ತು ನೋಂದಣಿ", ER: "ತುರ್ತು ವಿಭಾಗ", PH: "ಔಷಧಿ ಅಂಗಡಿ (ಫಾರ್ಮಸಿ)", LAB: "ಪ್ರಯೋಗಾಲಯ ಮತ್ತು ಎಕ್ಸ್-ರೇ", WH: "ಕಾಯುವ ಕೊಠಡಿ (ಟಿವಿ ಪರದೆ)" },
};

export const LOCS: Record<Lang, string[]> = {
  en: ["Main entrance / registration", "Waiting hall", "Ground floor corridor", "Floor 1", "Floor 2", "Pharmacy", "Parking area", "Other (write below)"],
  hi: ["मुख्य प्रवेश / पंजीकरण", "प्रतीक्षा कक्ष", "भूतल का गलियारा", "पहली मंज़िल", "दूसरी मंज़िल", "फ़ार्मेसी", "पार्किंग क्षेत्र", "अन्य (नीचे लिखें)"],
  kn: ["ಮುಖ್ಯ ಪ್ರವೇಶ / ನೋಂದಣಿ", "ಕಾಯುವ ಕೊಠಡಿ", "ನೆಲ ಮಹಡಿ ಕಾರಿಡಾರ್", "ಮೊದಲ ಮಹಡಿ", "ಎರಡನೇ ಮಹಡಿ", "ಫಾರ್ಮಸಿ", "ಪಾರ್ಕಿಂಗ್ ಪ್ರದೇಶ", "ಇತರೆ (ಕೆಳಗೆ ಬರೆಯಿರಿ)"],
};

const ORD: Record<Lang, string[]> = {
  en: ["first", "second", "third", "fourth"],
  hi: ["पहला", "दूसरा", "तीसरा", "चौथा"],
  kn: ["ಮೊದಲ", "ಎರಡನೇ", "ಮೂರನೇ", "ನಾಲ್ಕನೇ"],
};
const SIDE: Record<Lang, [string, string]> = {
  en: ["left", "right"], hi: ["बाईं", "दाईं"], kn: ["ಎಡಭಾಗದ", "ಬಲಭಾಗದ"],
};
const ROOMWORD: Record<Lang, string> = { en: "Room", hi: "कमरा", kn: "ಕೊಠಡಿ" };

export const tr = (lang: Lang, k: string) => EXTRA[lang][k] ?? EXTRA.en[k] ?? k;
export const placeName = (lang: Lang, code: string) => PLACE_NAMES[lang][code] ?? code;

export function directionsFor(lang: Lang, code: string): string {
  const r = ROOMS.find((x) => x.code === code);
  if (!r) return "";
  const door = Math.round((r.rect.x - 20) / 95);
  const left = r.rect.y < 100;
  const p = /^\d/.test(code) ? `${ROOMWORD[lang]} ${code}` : placeName(lang, code);
  const base = (r.floor === 0 ? EXTRA[lang].tmplG : EXTRA[lang].tmplU)
    .replace("{s}", SIDE[lang][left ? 0 : 1])
    .replace("{o}", ORD[lang][door])
    .replace("{p}", p)
    .replace("{f}", FLOORS[lang][r.floor]);
  const extra = EXTRA[lang]["extra_" + code];
  return extra ? `${base} ${extra}` : base;
}