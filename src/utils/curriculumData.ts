import type { CourseData, PracticeChallenge } from '../types';

export const SKILL_CATEGORIES = [
  'Computer Fundamentals',
  'File and Folder Management',
  'Keyboard and Typing Skills',
  'Internet and Browser Literacy',
  'Email and Digital Communication',
  'Online Safety',
  'Digital Productivity',
] as const;

export const INITIAL_CHALLENGES: PracticeChallenge[] = [
  {
    id: 'challenge_organize_documents',
    courseId: 'course_file_mgmt',
    lessonId: 'lesson_file_1',
    category: 'File and Folder Management',
    difficulty: 'Beginner',
    estimatedMinutes: 8,
    title: {
      en: 'Organize Your Documents',
      bn: 'আপনার ডকুমেন্টস সাজিয়ে রাখুন',
      hi: 'अपने दस्तावेज़ व्यवस्थित करें',
    },
    summary: {
      en: 'Create nested folders, make a text note, move it into the subfolder, and give it the right .txt extension.',
      bn: 'ফোল্ডার ও সাব-ফোল্ডার তৈরি করুন, টেক্সট ফাইল বানিয়ে সরান এবং শেষে .txt নাম দিন।',
      hi: 'फ़ोल्डर और सब-फ़ोल्डर बनाएं, एक टेक्स्ट फ़ाइल बनाकर उसे स्थानांतरित करें और सही .txt नाम दें।',
    },
    instructions: {
      en: [
        'Create a folder named "My Documents" on the Desktop.',
        'Open "My Documents" and create a subfolder named "Projects".',
        'Create a text file named "Introduction" (on Desktop or inside My Documents).',
        'Move the file into the "Projects" folder.',
        'Rename it to "Introduction.txt".',
      ],
      bn: [
        'ডেস্কটপে "My Documents" নামে একটি নতুন ফোল্ডার তৈরি করুন।',
        '"My Documents" ফোল্ডারটি খুলে ভেতরে "Projects" নামে একটি সাব-ফোল্ডার তৈরি করুন।',
        '"Introduction" নামে একটি টেক্সট ফাইল তৈরি করুন।',
        'ফাইলটিকে "Projects" ফোল্ডারের ভেতরে সরিয়ে নিন (Move)।',
        'ফাইলটির নাম বদলে "Introduction.txt" করুন।',
      ],
      hi: [
        'डेस्कटॉप पर "My Documents" नाम का फ़ोल्डर बनाएं।',
        '"My Documents" खोलकर उसके अंदर "Projects" नाम का सब-फ़ोल्डर बनाएं।',
        '"Introduction" नाम की एक टेक्स्ट फ़ाइल बनाएं।',
        'फ़ाइल को "Projects" फ़ोल्डर में स्थानांतरित करें (Move)।',
        'फ़ाइल का नाम बदलकर "Introduction.txt" रखें।',
      ],
    },
    hints: {
      en: [
        'Use the "New Folder" button on the top toolbar while you are on Desktop.',
        'Double-click (or tap Open) on "My Documents" before creating the "Projects" subfolder.',
        'Select your file, click "Move To", and choose "/My Documents/Projects". Then click "Rename".',
      ],
      bn: [
        'ডেস্কটপে থাকা অবস্থায় উপরের টুলবারের "নতুন ফোল্ডার" বাটনটি ব্যবহার করুন।',
        '"Projects" বানানোর আগে "My Documents" ফোল্ডারে ডাবল-ক্লিক করে ভেতরে প্রবেশ করুন।',
        'ফাইলটি বেছে "সরান" বোতামে চাপ দিয়ে "/My Documents/Projects" নির্বাচন করুন, তারপর "নাম বদলান"।',
      ],
      hi: [
        'डेस्कटॉप पर रहते हुए ऊपर टूलबार के "नया फ़ोल्डर" बटन का उपयोग करें।',
        '"Projects" बनाने से पहले "My Documents" पर डबल-क्लिक करके अंदर जाएं।',
        'फ़ाइल चुनकर "स्थानांतरित करें" दबाएं और "/My Documents/Projects" चुनें, फिर नाम बदलें।',
      ],
    },
    initialNodes: [
      {
        id: 'init_welcome',
        name: 'Welcome_Note.txt',
        type: 'file',
        parentId: null,
        content: 'Welcome to the KaushalLens virtual computer lab. Your real device files are never touched.',
      },
      {
        id: 'init_downloads',
        name: 'Downloads',
        type: 'folder',
        parentId: null,
      },
    ],
    steps: [
      {
        type: 'folder_exists',
        path: '/My Documents',
        concept: 'Directory creation',
        label: {
          en: 'Create folder "My Documents"',
          bn: '"My Documents" ফোল্ডার তৈরি করুন',
          hi: '"My Documents" फ़ोल्डर बनाएं',
        },
      },
      {
        type: 'folder_exists',
        path: '/My Documents/Projects',
        concept: 'Nested hierarchy',
        label: {
          en: 'Create subfolder "Projects" inside "My Documents"',
          bn: '"My Documents"-এর ভেতর "Projects" সাব-ফোল্ডার তৈরি করুন',
          hi: '"My Documents" के अंदर "Projects" सब-फ़ोल्डर बनाएं',
        },
      },
      {
        type: 'node_moved',
        actionType: 'move',
        targetNameIncludes: 'introduction',
        destinationPath: '/My Documents/Projects',
        concept: 'File relocation',
        label: {
          en: 'Move "Introduction" into "/My Documents/Projects"',
          bn: '"Introduction" ফাইলটি "Projects" ফোল্ডারে সরান',
          hi: '"Introduction" फ़ाइल को "Projects" में स्थानांतरित करें',
        },
      },
      {
        type: 'node_renamed',
        finalPath: '/My Documents/Projects/Introduction.txt',
        concept: 'File extension naming',
        label: {
          en: 'Ensure file is named "Introduction.txt" inside Projects',
          bn: 'Projects ফোল্ডারে ফাইলের নাম "Introduction.txt" নিশ্চিত করুন',
          hi: 'Projects में फ़ाइल का नाम "Introduction.txt" सुनिश्चित करें',
        },
      },
    ],
  },
  {
    id: 'challenge_clean_desktop',
    courseId: 'course_file_mgmt',
    lessonId: 'lesson_file_2',
    category: 'File and Folder Management',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    title: {
      en: 'Clean Desktop & Safe Deletion',
      bn: 'ডেস্কটপ পরিষ্কার ও নিরাপদ মুছে ফেলা',
      hi: 'डेस्कटॉप सफ़ाई और सुरक्षित डिलीट',
    },
    summary: {
      en: 'Sort invoices into a dedicated folder and safely move obsolete draft files to the Recycle Bin.',
      bn: 'ইনভয়েস ফাইলটি আলাদা ফোল্ডারে রাখুন এবং অপ্রয়োজনীয় ড্রাফট ফাইল রিসাইকেল বিনে পাঠান।',
      hi: 'इनवॉइस फ़ाइल को अलग फ़ोल्डर में रखें और पुरानी ड्राफ़्ट फ़ाइल को रीसायकल बिन में भेजें।',
    },
    instructions: {
      en: [
        'Create a folder named "Finance" on the Desktop.',
        'Move "Invoice_May.pdf" into the "Finance" folder.',
        'Delete "Old_Draft_DeleteMe.txt" so it moves safely to the Recycle Bin.',
        'Rename "note1" to "Meeting_Summary.txt".',
      ],
      bn: [
        'ডেস্কটপে "Finance" নামে একটি ফোল্ডার তৈরি করুন।',
        '"Invoice_May.pdf" ফাইলটি "Finance" ফোল্ডারে সরান।',
        '"Old_Draft_DeleteMe.txt" ফাইলটি মুছে রিসাইকেল বিনে পাঠান।',
        '"note1" ফাইলটির নাম বদলে "Meeting_Summary.txt" করুন।',
      ],
      hi: [
        'डेस्कटॉप पर "Finance" नाम का फ़ोल्डर बनाएं।',
        '"Invoice_May.pdf" को "Finance" फ़ोल्डर में स्थानांतरित करें।',
        '"Old_Draft_DeleteMe.txt" को सुरक्षित रूप से रीसायकल बिन में भेजें।',
        '"note1" का नाम बदलकर "Meeting_Summary.txt" करें।',
      ],
    },
    hints: {
      en: [
        'Use Move To on "Invoice_May.pdf" to place it inside "/Finance".',
        'Deleting sends items to the Recycle Bin where you can always restore them.',
      ],
      bn: [
        '"Invoice_May.pdf" বেছে "সরান" বোতামে চাপ দিয়ে "/Finance" সিলেক্ট করুন।',
        'Delete করলে ফাইল রিসাইকেল বিনে যায়, প্রয়োজনে ফিরিয়ে আনা যায়।',
      ],
      hi: [
        '"Invoice_May.pdf" चुनकर "स्थानांतरित करें" से "/Finance" चुनें।',
        'Delete करने से फ़ाइल रीसायकल बिन में जाती है, जिसे कभी भी वापस ला सकते हैं।',
      ],
    },
    initialNodes: [
      { id: 'c2_inv', name: 'Invoice_May.pdf', type: 'file', parentId: null, content: 'Invoice #1024 — Paid' },
      { id: 'c2_old', name: 'Old_Draft_DeleteMe.txt', type: 'file', parentId: null, content: 'Obsolete rough notes.' },
      { id: 'c2_note', name: 'note1', type: 'file', parentId: null, content: 'Team meeting takeaways.' },
    ],
    steps: [
      {
        type: 'folder_exists',
        path: '/Finance',
        concept: 'Category folders',
        label: { en: 'Create folder "Finance"', bn: '"Finance" ফোল্ডার তৈরি করুন', hi: '"Finance" फ़ोल्डर बनाएं' },
      },
      {
        type: 'file_exists',
        path: '/Finance/Invoice_May.pdf',
        concept: 'Filing documents',
        label: {
          en: 'Move "Invoice_May.pdf" into "Finance"',
          bn: '"Invoice_May.pdf" সরিয়ে "Finance"-এ রাখুন',
          hi: '"Invoice_May.pdf" को "Finance" में रखें',
        },
      },
      {
        type: 'node_trashed',
        name: 'Old_Draft_DeleteMe.txt',
        concept: 'Safe trash workflow',
        label: {
          en: 'Move "Old_Draft_DeleteMe.txt" to Recycle Bin',
          bn: '"Old_Draft_DeleteMe.txt" রিসাইকেল বিনে পাঠান',
          hi: '"Old_Draft_DeleteMe.txt" रीसायकल बिन में भेजें',
        },
      },
      {
        type: 'file_exists',
        path: '/Meeting_Summary.txt',
        concept: 'Descriptive naming',
        label: {
          en: 'Rename "note1" to "Meeting_Summary.txt"',
          bn: '"note1"-এর নাম "Meeting_Summary.txt" করুন',
          hi: '"note1" का नाम "Meeting_Summary.txt" रखें',
        },
      },
    ],
  },
  {
    id: 'challenge_archive_reports',
    courseId: 'course_file_mgmt',
    lessonId: 'lesson_file_3',
    category: 'File and Folder Management',
    difficulty: 'Advanced',
    estimatedMinutes: 12,
    title: {
      en: 'Archive Annual Reports',
      bn: 'বার্ষিক রিপোর্ট আর্কাইভ করুন',
      hi: 'वार्षिक रिपोर्ट संग्रहित करें',
    },
    summary: {
      en: 'Build a multi-level archive tree and organize raw spreadsheets into their correct year folder.',
      bn: 'একাধিক স্তরের আর্কাইভ ফোল্ডার বানিয়ে সঠিক বছরের ফোল্ডারে রিপোর্ট সাজান।',
      hi: 'बहु-स्तरीय आर्काइव फ़ोल्डर संरचना बनाकर रिपोर्ट को सही वर्ष के फ़ोल्डर में रखें।',
    },
    instructions: {
      en: [
        'Create a folder named "Archive" on the Desktop.',
        'Inside "Archive", create a subfolder named "2026".',
        'Move "Q1_Report.txt" into "/Archive/2026".',
        'Rename it inside "/Archive/2026" to "2026_Q1_Final.txt".',
      ],
      bn: [
        'ডেস্কটপে "Archive" ফোল্ডার তৈরি করুন।',
        '"Archive"-এর ভেতরে "2026" নামে সাব-ফোল্ডার বানান।',
        '"Q1_Report.txt" ফাইলটিকে "/Archive/2026"-এ সরান।',
        'ফাইলটির নাম বদলে "2026_Q1_Final.txt" করুন।',
      ],
      hi: [
        'डेस्कटॉप पर "Archive" फ़ोल्डर बनाएं।',
        '"Archive" के अंदर "2026" नाम का सब-फ़ोल्डर बनाएं।',
        '"Q1_Report.txt" को "/Archive/2026" में स्थानांतरित करें।',
        'इसका नाम बदलकर "2026_Q1_Final.txt" रखें।',
      ],
    },
    hints: {
      en: [
        'Create "Archive" first, open it, then create "2026".',
        'You can move first and rename second, or rename first and move second.',
      ],
      bn: [
        'আগে "Archive" বানিয়ে ভেতরে ঢুকুন, তারপর "2026" তৈরি করুন।',
        'সরানো ও নাম বদলানো যেকোনো ক্রমে করা যাবে।',
      ],
      hi: [
        'पहले "Archive" बनाएं, उसे खोलें और फिर "2026" बनाएं।',
        'आप पहले स्थानांतरित करके बाद में नाम बदल सकते हैं।',
      ],
    },
    initialNodes: [
      { id: 'c3_q1', name: 'Q1_Report.txt', type: 'file', parentId: null, content: 'Quarterly summary data for Q1.' },
      { id: 'c3_misc', name: 'Scratchpad.txt', type: 'file', parentId: null, content: 'Keep this on Desktop.' },
    ],
    steps: [
      {
        type: 'folder_exists',
        path: '/Archive',
        concept: 'Top-level archive',
        label: { en: 'Create folder "Archive"', bn: '"Archive" ফোল্ডার তৈরি করুন', hi: '"Archive" फ़ोल्डर बनाएं' },
      },
      {
        type: 'folder_exists',
        path: '/Archive/2026',
        concept: 'Year-based taxonomy',
        label: { en: 'Create subfolder "2026" inside Archive', bn: 'Archive-এ "2026" সাব-ফোল্ডার বানান', hi: 'Archive में "2026" सब-फ़ोल्डर बनाएं' },
      },
      {
        type: 'node_moved',
        actionType: 'move',
        targetNameIncludes: 'q1',
        destinationPath: '/Archive/2026',
        concept: 'Deep directory routing',
        label: { en: 'Move Q1 report into "/Archive/2026"', bn: 'Q1 রিপোর্ট "/Archive/2026"-এ সরান', hi: 'Q1 रिपोर्ट "/Archive/2026" में ले जाएं' },
      },
      {
        type: 'node_renamed',
        finalPath: '/Archive/2026/2026_Q1_Final.txt',
        concept: 'Standardized naming',
        label: { en: 'Name file "2026_Q1_Final.txt"', bn: 'ফাইলের নাম "2026_Q1_Final.txt" করুন', hi: 'फ़ाइल का नाम "2026_Q1_Final.txt" करें' },
      },
    ],
  },
];

export const INITIAL_COURSES: CourseData[] = [
  {
    id: 'course_fundamentals',
    category: 'Computer Fundamentals',
    title: 'Hardware, Software & Operating Systems',
    titleLocalized: {
      en: 'Hardware, Software & Operating Systems',
      bn: 'হার্ডওয়্যার, সফটওয়্যার ও অপারেটিং সিস্টেম',
      hi: 'हार्डवेयर, सॉफ़्टवेयर और ऑपरेटिंग सिस्टम',
    },
    description: 'Understand what happens inside a computer, input/output devices, RAM vs storage, and how desktop windows work.',
    descriptionLocalized: {
      en: 'Understand what happens inside a computer, input/output devices, RAM vs storage, and how desktop windows work.',
      bn: 'কম্পিউটারের ভেতরে কী ঘটে, ইনপুট-আউটপুট ডিভাইস, RAM বনাম স্টোরেজ এবং ডেস্কটপ উইন্ডো কীভাবে কাজ করে জানুন।',
      hi: 'कंप्यूटर के अंदर क्या होता है, इनपुट/आउटपुट डिवाइस, RAM बनाम स्टोरेज और डेस्कटॉप विंडो की कार्यप्रणाली समझें।',
    },
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    objectives: [
      'Distinguish between physical hardware and software applications.',
      'Explain why saving work moves data from memory to storage.',
      'Navigate the desktop, taskbar, and application windows confidently.',
    ],
    prerequisites: ['None'],
    published: true,
    sequence: 1,
    lessons: [
      {
        id: 'lesson_fund_1',
        courseId: 'course_fundamentals',
        title: '1. Understanding Files, Memory & Storage',
        summary: 'Learn the everyday mental model of how computers hold and save your work.',
        contentEn:
          'Think of RAM (memory) as your study desk: everything you are actively working on sits right in front of you. Storage (SSD or hard drive) is your bookshelf: when you click Save, your work is stored safely even after turning off the power.\n\nKey actions:\n• Hardware: screen, keyboard, mouse, processor.\n• Software: browser, text editor, operating system.\n• Always save work before shutting down.',
        contentBn:
          'RAM (মেমোরি)-কে আপনার পড়ার টেবিল হিসেবে ভাবুন: আপনি এখন যে কাজটি করছেন তা টেবিলে খোলা থাকে। স্টোরেজ (SSD/হার্ড ড্রাইভ) হলো বইয়ের তাক: Save বোতামে ক্লিক করলে বিদ্যুৎ বন্ধ হলেও কাজটি নিরাপদে থাকে।\n\nমূল বিষয়:\n• হার্ডওয়্যার: মনিটর, কীবোর্ড, মাউস।\n• সফটওয়্যার: ব্রাউজার, নোটপ্যাড, অপারেটিং সিস্টেম।',
        contentHi:
          'RAM (मेमोरी) को अपनी पढ़ने की मेज़ समझें: जो काम आप अभी कर रहे हैं वह मेज़ पर खुला रहता है। स्टोरेज (SSD/हार्ड ड्राइव) आपकी किताबों की अलमारी है: Save करने से बिजली बंद होने पर भी काम सुरक्षित रहता है।\n\nमुख्य बातें:\n• हार्डवेयर: स्क्रीन, कीबोर्ड, माउस।\n• सॉफ़्टवेयर: ब्राउज़र, टेक्स्ट एडिटर, ऑपरेटिंग सिस्टम।',
        sequence: 1,
        estimatedMinutes: 10,
        published: true,
      },
    ],
  },
  {
    id: 'course_file_mgmt',
    category: 'File and Folder Management',
    title: 'Organizing Files, Folders & Extensions',
    titleLocalized: {
      en: 'Organizing Files, Folders & Extensions',
      bn: 'ফাইল, ফোল্ডার ও এক্সটেনশন সাজানো',
      hi: 'फ़ाइल, फ़ोल्डर और एक्सटेंशन प्रबंधन',
    },
    description: 'Build clear folder hierarchies, rename items with accurate extensions, move files safely, and recover items from Recycle Bin.',
    descriptionLocalized: {
      en: 'Build clear folder hierarchies, rename items with accurate extensions, move files safely, and recover items from Recycle Bin.',
      bn: 'পরিষ্কার ফোল্ডার কাঠামো তৈরি করুন, সঠিক এক্সটেনশনসহ নাম বদলান এবং রিসাইকেল বিন থেকে ফাইল ফিরিয়ে আনুন।',
      hi: 'साफ़ फ़ोल्डर संरचना बनाएं, सही एक्सटेंशन के साथ नाम बदलें और रीसायकल बिन से फ़ाइलें पुनर्स्थापित करें।',
    },
    difficulty: 'Beginner',
    estimatedMinutes: 25,
    objectives: [
      'Create nested folders using meaningful names.',
      'Move and rename files without losing extensions like .txt or .pdf.',
      'Use Recycle Bin safely instead of permanently deleting drafts.',
    ],
    prerequisites: ['Computer Fundamentals'],
    published: true,
    sequence: 2,
    challengeId: 'challenge_organize_documents',
    lessons: [
      {
        id: 'lesson_file_1',
        courseId: 'course_file_mgmt',
        title: '1. Folder Trees & File Extensions',
        summary: 'Design predictable directory structures that scale from personal notes to office projects.',
        contentEn:
          'A clean folder path such as /My Documents/Projects/Introduction.txt tells you immediately where a file lives and what type of file it is.\n\nChecklist:\n1. Group related files under one parent folder.\n2. Keep file names clear and short—avoid names like "newfile1".\n3. Never remove the extension (.txt, .pdf, .jpg) when renaming.',
        contentBn:
          '/My Documents/Projects/Introduction.txt-এর মতো পরিষ্কার পাথ দেখে সহজেই বোঝা যায় ফাইলটি কোথায় আছে এবং এটি কী ধরনের ফাইল।\n\nচেকলিস্ট:\n১. একই ধরনের ফাইল একটি মূল ফোল্ডারের ভেতরে রাখুন।\n২. ফাইলের স্পষ্ট নাম দিন ("newfile1" এড়িয়ে চলুন)।\n৩. নাম বদলানোর সময় .txt বা .pdf এক্সটেনশন মুছবেন না।',
        contentHi:
          '/My Documents/Projects/Introduction.txt जैसा स्पष्ट पथ तुरंत बताता है कि फ़ाइल कहाँ रखी है और किस प्रकार की है।\n\nचेकलिस्ट:\n1. संबंधित फ़ाइलों को एक मुख्य फ़ोल्डर के अंदर रखें।\n2. स्पष्ट नाम दें ("newfile1" से बचें)।\n3. नाम बदलते समय .txt या .pdf एक्सटेंशन न हटाएं।',
        sequence: 1,
        estimatedMinutes: 12,
        published: true,
      },
    ],
  },
  {
    id: 'course_keyboard',
    category: 'Keyboard and Typing Skills',
    title: 'Essential Shortcuts & Home-Row Typing',
    titleLocalized: {
      en: 'Essential Shortcuts & Home-Row Typing',
      bn: 'প্রয়োজনীয় শর্টকাট ও টাইপিং দক্ষতা',
      hi: 'ज़रूरी शॉर्टकट और टाइपिंग कौशल',
    },
    description: 'Type faster with proper hand posture and save hours using Copy, Paste, Undo, Find, and Window switching shortcuts.',
    descriptionLocalized: {
      en: 'Type faster with proper hand posture and save hours using Copy, Paste, Undo, Find, and Window switching shortcuts.',
      bn: 'সঠিক আঙুল বিন্যাস ও Copy, Paste, Undo, Find শর্টকাট শিখে দ্রুত কাজ করুন।',
      hi: 'सही उंगली स्थिति और Copy, Paste, Undo, Find शॉर्टकट सीखकर तेज़ी से काम करें।',
    },
    difficulty: 'Beginner',
    estimatedMinutes: 15,
    objectives: [
      'Memorize Ctrl+C, Ctrl+V, Ctrl+Z, Ctrl+S, and Ctrl+F.',
      'Place fingers accurately on the home row (ASDF / JKL;).',
    ],
    prerequisites: ['Computer Fundamentals'],
    published: true,
    sequence: 3,
    lessons: [
      {
        id: 'lesson_key_1',
        courseId: 'course_keyboard',
        title: '1. Five Daily Time-Saving Shortcuts',
        summary: 'Core shortcuts that work across browsers, documents, and folders.',
        contentEn:
          'Practice these five shortcuts daily:\n• Ctrl + C: Copy selected text or item.\n• Ctrl + V: Paste from clipboard.\n• Ctrl + Z: Undo your last mistake immediately.\n• Ctrl + S: Save your document.\n• Ctrl + F: Find any word on a page.',
        contentBn:
          'প্রতিদিন এই ৫টি শর্টকাট অনুশীলন করুন:\n• Ctrl + C: কপি করুন\n• Ctrl + V: পেস্ট করুন\n• Ctrl + Z: শেষ ভুল বাতিল করুন (Undo)\n• Ctrl + S: সেভ করুন\n• Ctrl + F: শব্দ খুঁজুন',
        contentHi:
          'प्रतिदिन ये 5 शॉर्टकट अभ्यास करें:\n• Ctrl + C: कॉपी करें\n• Ctrl + V: पेस्ट करें\n• Ctrl + Z: पिछली गलती पूर्ववत करें (Undo)\n• Ctrl + S: सहेजें (Save)\n• Ctrl + F: शब्द खोजें',
        sequence: 1,
        estimatedMinutes: 8,
        published: true,
      },
    ],
  },
  {
    id: 'course_browser',
    category: 'Internet and Browser Literacy',
    title: 'Smart Searching, Tabs & URL Safety',
    titleLocalized: {
      en: 'Smart Searching, Tabs & URL Safety',
      bn: 'স্মার্ট সার্চ, ট্যাব ও ওয়েব ঠিকানা যাচাই',
      hi: 'स्मार्ट खोज, टैब और URL सुरक्षा',
    },
    description: 'Read web addresses accurately, organize browser tabs, bookmark trustworthy resources, and verify search results.',
    descriptionLocalized: {
      en: 'Read web addresses accurately, organize browser tabs, bookmark trustworthy resources, and verify search results.',
      bn: 'ওয়েব ঠিকানা সঠিকভাবে পড়ুন, ব্রাউজার ট্যাব সাজান এবং নির্ভরযোগ্য তথ্য যাচাই করুন।',
      hi: 'वेब पते सही तरीके से पढ़ें, टैब व्यवस्थित करें और विश्वसनीय परिणामों की पहचान करें।',
    },
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    objectives: [
      'Spot the real domain name inside any URL.',
      'Manage downloads and bookmarks efficiently.',
    ],
    prerequisites: ['Computer Fundamentals'],
    published: true,
    sequence: 4,
    lessons: [
      {
        id: 'lesson_web_1',
        courseId: 'course_browser',
        title: '1. Reading a Web Address (URL)',
        summary: 'Identify secure HTTPS sites and official domains before entering personal details.',
        contentEn:
          'Look right before the first single slash (/) to verify the true domain.\nExample: https://portal.bank.example/login belongs to bank.example.\nAlways check spelling carefully to avoid look-alike websites.',
        contentBn:
          'প্রথম স্ল্যাশ (/) এর ঠিক আগের অংশটি আসল ডোমেইন নাম। কোনো তথ্য দেওয়ার আগে বানান ও HTTPS চিহ্নটি ভালোভাবে যাচাই করুন।',
        contentHi:
          'पहले स्लैश (/) से ठीक पहले वाला हिस्सा असली डोमेन नाम होता है। कोई भी जानकारी भरने से पहले स्पेलिंग और HTTPS ज़रूर जांचें।',
        sequence: 1,
        estimatedMinutes: 10,
        published: true,
      },
    ],
  },
  {
    id: 'course_email',
    category: 'Email and Digital Communication',
    title: 'Professional Email & Clear Attachments',
    titleLocalized: {
      en: 'Professional Email & Clear Attachments',
      bn: 'পেশাদার ইমেইল ও নিরাপদ অ্যাটাচমেন্ট',
      hi: 'पेशेवर ईमेल और सुरक्षित अटैचमेंट',
    },
    description: 'Write clear subject lines, understand To vs CC vs BCC, attach documents cleanly, and reply politely.',
    descriptionLocalized: {
      en: 'Write clear subject lines, understand To vs CC vs BCC, attach documents cleanly, and reply politely.',
      bn: 'স্পষ্ট বিষয় লিখুন, To/CC/BCC বুঝুন এবং সঠিকভাবে ফাইল অ্যাটাচ করে ইমেইল পাঠান।',
      hi: 'स्पष्ट विषय लिखें, To/CC/BCC का अंतर समझें और सही फ़ाइल अटैच करके ईमेल भेजें।',
    },
    difficulty: 'Intermediate',
    estimatedMinutes: 18,
    objectives: [
      'Structure emails with clear subject, greeting, body, and sign-off.',
      'Choose CC vs BCC correctly for group communication.',
    ],
    prerequisites: ['Internet and Browser Literacy'],
    published: true,
    sequence: 5,
    lessons: [
      {
        id: 'lesson_email_1',
        courseId: 'course_email',
        title: '1. Subject Lines, CC and BCC',
        summary: 'Prevent accidental leaks and write emails people read immediately.',
        contentEn:
          '• Subject: Short summary such as "Leave Request — 14 July".\n• To: Primary recipient who needs to reply.\n• CC: People kept informed openly.\n• BCC: Hidden copy to protect recipients’ privacy in large groups.',
        contentBn:
          '• Subject: সংক্ষিপ্ত ও স্পষ্ট বিষয়।\n• To: মূল প্রাপক যিনি উত্তর দেবেন।\n• CC: অন্যদের অবগত রাখার জন্য।\n• BCC: বড় গ্রুপে ইমেইল ঠিকানা গোপন রাখার জন্য।',
        contentHi:
          '• Subject: छोटा और स्पष्ट विषय।\n• To: मुख्य प्राप्तकर्ता।\n• CC: जानकारी में रखने के लिए।\n• BCC: बड़े समूह में ईमेल पता गोपनीय रखने के लिए।',
        sequence: 1,
        estimatedMinutes: 9,
        published: true,
      },
    ],
  },
  {
    id: 'course_safety',
    category: 'Online Safety',
    title: 'Passwords, 2FA & Phishing Defense',
    titleLocalized: {
      en: 'Passwords, 2FA & Phishing Defense',
      bn: 'পাসওয়ার্ড, 2FA ও ফিশিং সুরক্ষা',
      hi: 'पासवर्ड, 2FA और फ़िशिंग से बचाव',
    },
    description: 'Protect personal accounts with strong passphrases, two-factor authentication, and calm scam verification habits.',
    descriptionLocalized: {
      en: 'Protect personal accounts with strong passphrases, two-factor authentication, and calm scam verification habits.',
      bn: 'শক্তিশালী পাসওয়ার্ড, টু-ফ্যাক্টর অথেনটিকেশন ও স্ক্যাম চেনার অভ্যাস গড়ে আপনার অ্যাকাউন্ট সুরক্ষিত রাখুন।',
      hi: 'मज़बूत पासवर्ड, टू-फ़ैक्टर ऑथेंटिकेशन और स्कैम पहचानने की आदतों से अपने खाते सुरक्षित रखें।',
    },
    difficulty: 'Intermediate',
    estimatedMinutes: 22,
    objectives: [
      'Identify urgent phishing messages and fake OTP requests.',
      'Build unique passphrases with 2-step verification enabled.',
    ],
    prerequisites: ['Email and Digital Communication'],
    published: true,
    sequence: 6,
    lessons: [
      {
        id: 'lesson_safety_1',
        courseId: 'course_safety',
        title: '1. Four Signs of a Phishing Attempt',
        summary: 'Pause and check before clicking any urgent link or sharing an OTP.',
        contentEn:
          'Red flags to watch:\n1. False urgency ("Account closes in 2 hours!").\n2. Unexpected sender domain.\n3. Requests for OTP, PIN, or password.\n4. Mismatched links when hovering.',
        contentBn:
          'সতর্ক হওয়ার ৪টি লক্ষণ:\n১. অতিরিক্ত তাড়া দেখানো ("২ ঘণ্টায় অ্যাকাউন্ট বন্ধ হবে")।\n২. অচেনা প্রেরকের ইমেইল।\n৩. OTP বা পাসওয়ার্ড চাওয়া।\n৪. লিংকের বানানে গরমিল।',
        contentHi:
          'सतर्क रहने के 4 संकेत:\n1. अनावश्यक जल्दबाज़ी ("2 घंटे में खाता बंद हो जाएगा")।\n2. अज्ञात प्रेषक डोमेन।\n3. OTP, PIN या पासवर्ड की मांग।\n4. संदिग्ध या गलत स्पेलिंग वाला लिंक।',
        sequence: 1,
        estimatedMinutes: 11,
        published: true,
      },
    ],
  },
  {
    id: 'course_productivity',
    category: 'Digital Productivity',
    title: 'Documents, Spreadsheets & Cloud Sync',
    titleLocalized: {
      en: 'Documents, Spreadsheets & Cloud Sync',
      bn: 'ডকুমেন্ট, স্প্রেডশিট ও ক্লাউড সিঙ্ক',
      hi: 'दस्तावेज़, स्प्रेडशीट और क्लाउड सिंक',
    },
    description: 'Create clean formatted reports, simple expense trackers using SUM/AVERAGE formulas, and reliable cloud backups.',
    descriptionLocalized: {
      en: 'Create clean formatted reports, simple expense trackers using SUM/AVERAGE formulas, and reliable cloud backups.',
      bn: 'পরিষ্কার রিপোর্ট, SUM/AVERAGE ফর্মুলা দিয়ে হিসাব ও নিরাপদ ক্লাউড ব্যাকআপ তৈরি করুন।',
      hi: 'साफ़ रिपोर्ट, SUM/AVERAGE फ़ॉर्मूला के साथ खर्च ट्रैकर और सुरक्षित क्लाउड बैकअप बनाएं।',
    },
    difficulty: 'Advanced',
    estimatedMinutes: 25,
    objectives: [
      'Format headings and bullet lists cleanly in documents.',
      'Use SUM and AVERAGE formulas in spreadsheets.',
      'Back up critical work safely to cloud folders.',
    ],
    prerequisites: ['File and Folder Management'],
    published: true,
    sequence: 7,
    lessons: [
      {
        id: 'lesson_prod_1',
        courseId: 'course_productivity',
        title: '1. Everyday Spreadsheet Formulas',
        summary: 'Turn manual addition into accurate, reusable formulas.',
        contentEn:
          'Start every spreadsheet formula with an equals sign (=).\n• Total: =SUM(B2:B10)\n• Average: =AVERAGE(B2:B10)\n• Keep column headers descriptive and numbers unmixed with text.',
        contentBn:
          'প্রতিটি স্প্রেডশিট ফর্মুলা সমান চিহ্ন (=) দিয়ে শুরু হয়:\n• যোগফল: =SUM(B2:B10)\n• গড়: =AVERAGE(B2:B10)',
        contentHi:
          'हर स्प्रेडशीट फ़ॉर्मूला बराबर चिन्ह (=) से शुरू होता है:\n• कुल: =SUM(B2:B10)\n• औसत: =AVERAGE(B2:B10)',
        sequence: 1,
        estimatedMinutes: 12,
        published: true,
      },
    ],
  },
];
