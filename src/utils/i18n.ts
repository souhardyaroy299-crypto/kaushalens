import type { LanguageCode } from '../types';

export const LANGUAGE_LABELS: Record<LanguageCode, { name: string; native: string }> = {
  en: { name: 'English', native: 'English' },
  bn: { name: 'Bengali', native: 'বাংলা' },
  hi: { name: 'Hindi', native: 'हिन्दी' },
};

export const UI_COPY: Record<
  LanguageCode,
  {
    tagline: string;
    heroTitle: string;
    heroSubtitle: string;
    startFreeLab: string;
    signInGoogle: string;
    exploreLibrary: string;
    navDashboard: string;
    navAiTeacher: string;
    navSkillLibrary: string;
    navPracticeLab: string;
    navAssessments: string;
    navMyResults: string;
    navHistory: string;
    navProfile: string;
    navInstructor: string;
    navAdmin: string;
    evaluateBtn: string;
    hintBtn: string;
    resetBtn: string;
    newFolder: string;
    newFile: string;
    rename: string;
    move: string;
    delete: string;
    restore: string;
    trash: string;
    home: string;
    pendingTitle: string;
    pendingBody: string;
    aiPlaceholder: string;
    send: string;
    suggestedQuestions: string[];
  }
> = {
  en: {
    tagline: 'Learn. Practise. Get Evaluated.',
    heroTitle: 'Practical digital skills taught, observed, and evaluated clearly.',
    heroSubtitle:
      'Master everyday computer literacy in English, Bengali, or Hindi through guided lessons, an interactive virtual desktop, and verified event-based evaluations.',
    startFreeLab: 'Open Free Practice Lab',
    signInGoogle: 'Continue with Google',
    exploreLibrary: 'Browse Skill Library',
    navDashboard: 'Dashboard',
    navAiTeacher: 'AI Teacher',
    navSkillLibrary: 'Skill Library',
    navPracticeLab: 'Practice Lab',
    navAssessments: 'Assessments',
    navMyResults: 'My Results',
    navHistory: 'Learning History',
    navProfile: 'Profile & Settings',
    navInstructor: 'Instructor Hub',
    navAdmin: 'Admin Console',
    evaluateBtn: 'Evaluate Challenge',
    hintBtn: 'Hint',
    resetBtn: 'Reset Workspace',
    newFolder: 'New Folder',
    newFile: 'New File',
    rename: 'Rename',
    move: 'Move To',
    delete: 'Delete',
    restore: 'Restore',
    trash: 'Recycle Bin',
    home: 'Desktop',
    pendingTitle: 'Account awaiting administrator approval',
    pendingBody:
      'Your Gmail address is verified. While an administrator reviews your account for cohort tracking and saved reports, you can freely use the Practice Lab and Skill Library.',
    aiPlaceholder: 'Ask about folders, file extensions, typing, email, or online safety...',
    send: 'Send',
    suggestedQuestions: [
      'What is the difference between a file and a folder?',
      'Why do we add .txt at the end of a file name?',
      'How can I spot a phishing email safely?',
      'Give me 3 steps to organize messy desktop files.',
    ],
  },
  bn: {
    tagline: 'শিখুন। অনুশীলন করুন। মূল্যায়ন পান।',
    heroTitle: 'হাতে-কলমে ডিজিটাল দক্ষতা শিখুন, অনুশীলন করুন ও নির্ভুল মূল্যায়ন পান।',
    heroSubtitle:
      'বাংলা, হিন্দি বা ইংরেজিতে সহজ পাঠ, ভার্চুয়াল কম্পিউটার ল্যাব এবং বাস্তব অ্যাকশন-ভিত্তিক মূল্যায়নের মাধ্যমে প্রতিদিনের কম্পিউটার দক্ষতা আয়ত্ত করুন।',
    startFreeLab: 'ফ্রি প্র্যাকটিস ল্যাব খুলুন',
    signInGoogle: 'Google দিয়ে প্রবেশ করুন',
    exploreLibrary: 'স্কিল লাইব্রেরি দেখুন',
    navDashboard: 'ড্যাশবোর্ড',
    navAiTeacher: 'AI শিক্ষক',
    navSkillLibrary: 'স্কিল লাইব্রেরি',
    navPracticeLab: 'প্র্যাকটিস ল্যাব',
    navAssessments: 'মূল্যায়ন',
    navMyResults: 'আমার ফলাফল',
    navHistory: 'শেখার ইতিহাস',
    navProfile: 'প্রোফাইল ও সেটিংস',
    navInstructor: 'প্রশিক্ষক প্যানেল',
    navAdmin: 'অ্যাডমিন কনসোল',
    evaluateBtn: 'কাজ মূল্যায়ন করুন',
    hintBtn: 'ইঙ্গিত',
    resetBtn: 'রিসেট করুন',
    newFolder: 'নতুন ফোল্ডার',
    newFile: 'নতুন ফাইল',
    rename: 'নাম বদলান',
    move: 'সরান',
    delete: 'মুছুন',
    restore: 'ফিরিয়ে আনুন',
    trash: 'রিসাইকেল বিন',
    home: 'ডেস্কটপ',
    pendingTitle: 'অ্যাকাউন্ট অ্যাডমিনের অনুমোদনের অপেক্ষায়',
    pendingBody:
      'আপনার Gmail যাচাই হয়েছে। অ্যাডমিন আপনার অ্যাকাউন্ট অনুমোদন না করা পর্যন্ত আপনি ফ্রি প্র্যাকটিস ল্যাব ও স্কিল লাইব্রেরি ব্যবহার করতে পারবেন।',
    aiPlaceholder: 'ফোল্ডার, ফাইল এক্সটেনশন, টাইপিং, ইমেইল বা অনলাইন নিরাপত্তা সম্পর্কে জিজ্ঞাসা করুন...',
    send: 'পাঠান',
    suggestedQuestions: [
      'ফাইল এবং ফোল্ডারের মধ্যে পার্থক্য কী?',
      'ফাইলের নামের শেষে .txt কেন যোগ করা হয়?',
      'ভুয়া বা ফিশিং ইমেইল কীভাবে চিনব?',
      'ডেস্কটপের অগোছালো ফাইল সাজানোর ৩টি সহজ ধাপ বলো।',
    ],
  },
  hi: {
    tagline: 'सीखें। अभ्यास करें। मूल्यांकन पाएं।',
    heroTitle: 'व्यावहारिक डिजिटल कौशल सीखें, अभ्यास करें और सटीक मूल्यांकन पाएं।',
    heroSubtitle:
      'हिन्दी, बांग्ला या अंग्रेज़ी में सरल पाठ, इंटरैक्टिव वर्चुअल डेस्कटॉप और वास्तविक गतिविधि-आधारित मूल्यांकन के साथ कंप्यूटर साक्षरता में निपुण बनें।',
    startFreeLab: 'मुफ़्त प्रैक्टिस लैब खोलें',
    signInGoogle: 'Google से जारी रखें',
    exploreLibrary: 'स्किल लाइब्रेरी देखें',
    navDashboard: 'डैशबोर्ड',
    navAiTeacher: 'AI शिक्षक',
    navSkillLibrary: 'स्किल लाइब्रेरी',
    navPracticeLab: 'प्रैक्टिस लैब',
    navAssessments: 'मूल्यांकन',
    navMyResults: 'मेरे परिणाम',
    navHistory: 'सीखने का इतिहास',
    navProfile: 'प्रोफ़ाइल और सेटिंग्स',
    navInstructor: 'प्रशिक्षक पैनल',
    navAdmin: 'एडमिन कंसोल',
    evaluateBtn: 'कार्य का मूल्यांकन करें',
    hintBtn: 'संकेत',
    resetBtn: 'रीसेट करें',
    newFolder: 'नया फ़ोल्डर',
    newFile: 'नई फ़ाइल',
    rename: 'नाम बदलें',
    move: 'स्थानांतरित करें',
    delete: 'हटाएं',
    restore: 'पुनर्स्थापित करें',
    trash: 'रीसायकल बिन',
    home: 'डेस्कटॉप',
    pendingTitle: 'खाता व्यवस्थापक की स्वीकृति की प्रतीक्षा में है',
    pendingBody:
      'आपका Gmail पता सत्यापित है। जब तक एडमिन आपके खाते को मंज़ूरी देते हैं, तब तक आप मुफ़्त प्रैक्टिस लैब और स्किल लाइब्रेरी का उपयोग कर सकते हैं।',
    aiPlaceholder: 'फ़ोल्डर, फ़ाइल एक्सटेंशन, टाइपिंग, ईमेल या ऑनलाइन सुरक्षा के बारे में पूछें...',
    send: 'भेजें',
    suggestedQuestions: [
      'फ़ाइल और फ़ोल्डर में क्या अंतर है?',
      'फ़ाइल के नाम के अंत में .txt क्यों लगाते हैं?',
      'फ़िशिंग या नकली ईमेल को सुरक्षित रूप से कैसे पहचानें?',
      'डेस्कटॉप की फ़ाइलें व्यवस्थित करने के 3 सरल चरण बताएं।',
    ],
  },
};

export function getStaticLearningFallback(language: LanguageCode, question: string): string {
  const q = question.toLowerCase();
  if (language === 'bn') {
    if (q.includes('folder') || q.includes('ফোল্ডার') || q.includes('file') || q.includes('ফাইল')) {
      return 'সহজ পাঠ গাইড (অফলাইন রেফারেন্স):\n\n১. ফাইল হলো একটি একক নথি (যেমন নোট, ছবি বা PDF)।\n২. ফোল্ডার হলো একটি বাক্সের মতো, যার মধ্যে অনেকগুলো ফাইল বা সাব-ফোল্ডার সাজিয়ে রাখা যায়।\n৩. .txt এক্সটেনশন কম্পিউটারকে বলে যে এটি একটি সাধারণ টেক্সট ফাইল।\n\nঅনুশীলন: প্র্যাকটিস ল্যাবে গিয়ে "My Documents" ফোল্ডার তৈরি করে তার ভেতর "Projects" সাব-ফোল্ডার বানান।';
    }
    return 'সহজ পাঠ গাইড (অফলাইন রেফারেন্স):\n\n• প্রতিটি নতুন কাজ ছোট ধাপে ভাগ করুন।\n• গুরুত্বপূর্ণ ফাইল স্পষ্ট নামে নির্দিষ্ট ফোল্ডারে সংরক্ষণ করুন।\n• অজানা লিংক বা পাসওয়ার্ড চাওয়া ইমেইল এড়িয়ে চলুন।\n• অনুশীলনের জন্য প্র্যাকটিস ল্যাবে "Organize Your Documents" চ্যালেঞ্জটি চেষ্টা করুন।';
  }
  if (language === 'hi') {
    if (q.includes('folder') || q.includes('फ़ोल्डर') || q.includes('file') || q.includes('फ़ाइल')) {
      return 'त्वरित संदर्भ गाइड (ऑफ़लाइन):\n\n1. फ़ाइल एक एकल दस्तावेज़ है (जैसे नोट, फ़ोटो या PDF)।\n2. फ़ोल्डर एक डिब्बे की तरह है जिसमें कई फ़ाइलें और सब-फ़ोल्डर व्यवस्थित रखे जाते हैं।\n3. .txt एक्सटेंशन कंप्यूटर को बताता है कि यह एक सामान्य टेक्स्ट फ़ाइल है।\n\nअभ्यास: प्रैक्टिस लैब में "My Documents" फ़ोल्डर बनाकर उसके अंदर "Projects" सब-फ़ोल्डर तैयार करें।';
    }
    return 'त्वरित संदर्भ गाइड (ऑफ़लाइन):\n\n• किसी भी कंप्यूटर कार्य को छोटे-छोटे चरणों में पूरा करें।\n• फ़ाइलों को स्पष्ट नाम दें और सही फ़ोल्डर में रखें।\n• किसी भी संदिग्ध लिंक या पासवर्ड मांगने वाले ईमेल से बचें।\n• अभ्यास के लिए प्रैक्टिस लैब में "Organize Your Documents" चुनौती शुरू करें।';
  }
  if (q.includes('folder') || q.includes('file') || q.includes('extension')) {
    return 'Static Learning Reference (AI unavailable right now):\n\n1. A file holds actual information (a note, image, or report).\n2. A folder is a container used to group related files and subfolders.\n3. A file extension like .txt tells the computer which program opens that file.\n\nNext step: Open the Practice Lab and complete "Organize Your Documents" to practise creating, moving, and renaming files.';
  }
  return 'Static Learning Reference (AI unavailable right now):\n\n• Break computer tasks into one clear action at a time.\n• Use descriptive names and store files inside structured folders.\n• Never share passwords or click unexpected email attachments.\n• Open the Practice Lab to practise hands-on file management with instant rule-based checking.';
}
