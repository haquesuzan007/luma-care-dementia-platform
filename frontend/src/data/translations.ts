import {
  ActivityCategoryId,
  InterestTag,
  LanguageCode,
  ParticipantMood,
} from '../types';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  speechLocale: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English (India)', speechLocale: 'en-IN' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', speechLocale: 'hi-IN' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', speechLocale: 'bn-IN' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', speechLocale: 'ta-IN' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', speechLocale: 'kn-IN' },
];

export interface TranslationBundle {
  brandName: string;
  navPatient: string;
  navCaregiver: string;
  navDoctor: string;
  navArchitecture: string;
  navAcademic: string;
  voiceReadPage: string;
  voiceStopReading: string;
  greetingPrefix: string;
  gentleSubtitle: string;
  chosenForTodayTitle: string;
  whyThisActivity: string;
  allCategoriesTitle: string;
  startActivity: string;
  listenPrompt: string;
  backToHome: string;
  finishAndReflect: string;
  howDidThisFeel: string;
  saveReflection: string;
  nonDiagnosticBanner: string;
  largeTextLabel: string;
  highContrastLabel: string;
  calmVoiceLabel: string;
  aboutMinutes: (minutes: number) => string;
  pickedByFamily: string;
  okayLabel: string;
  sessionSavedLogged: (name: string, title: string) => string;
  sessionSavedUnlogged: (name: string, title: string) => string;
  moodLabels: Record<ParticipantMood, string>;
  interestLabels: Record<InterestTag, string>;
  categoryNames: Record<ActivityCategoryId, string>;
  categoryDescriptions: Record<ActivityCategoryId, string>;
  reasonTemplates: {
    interestMatch: (interests: string) => string;
    caregiverPinned: string;
    enjoyedHistory: string;
    varietyBalance: string;
    gentlePace: string;
  };
  playerUi: {
    optionalNoteLabel: string;
    optionalNotePlaceholder: string;
    goodTrySaying: (answer: string) => string;
    tryAnotherOne: string;
    writeMemoryLabel: string;
    writeMemoryPlaceholder: string;
    seeNextScene: string;
    tapSoftNoteTitle: string;
    tapSoftNoteDesc: string;
    playFullTune: string;
    tapsLabel: string;
    flowerMatchPrompt: string;
    flowerMatchedDone: string;
    flowerNames: {
      marigold: string;
      lotus: string;
      hibiscus: string;
      jasmine: string;
      rose: string;
      sunflower: string;
    };
    flowerGentleHint: string;
    musicSoundboardTab: string;
    musicCallEchoTab: string;
    musicAmbientHumOn: string;
    musicAmbientHumOff: string;
    musicCallListen: string;
    musicCallYourTurn: string;
    musicCallWellDone: string;
    musicCallPlayNext: string;
    musicPads: {
      drum: string;
      chime: string;
      harp: string;
      rain_stick: string;
      singing_bowl: string;
    };
    sequencePrompt: string;
    startOver: string;
    breatheIn: string;
    holdSoftly: string;
    breatheOut: string;
    pauseLabel: string;
    continueLabel: string;
    breatheVoiceCue: string;
  };
  companionUi: {
    title: string;
    subtitle: string;
    tapToTalk: string;
    listeningNow: string;
    typePlaceholder: string;
    sendButton: string;
    youLabel: string;
    lumaLabel: string;
    voiceNotSupported: string;
    quickPrompts: string[];
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    brandName: 'LUMA CARE',
    navPatient: 'Patient',
    navCaregiver: 'Caregiver',
    navDoctor: 'Doctor',
    navArchitecture: 'Architecture',
    navAcademic: 'Report',
    voiceReadPage: 'Listen',
    voiceStopReading: 'Stop',
    greetingPrefix: 'Hello',
    gentleSubtitle:
      'Take your time today. Pick whatever feels nice to do. There is no hurry at all, and every answer is welcome.',
    chosenForTodayTitle: 'Picked gently for you today',
    whyThisActivity: 'Why you might like this',
    allCategoriesTitle: 'Nice things to enjoy today',
    startActivity: 'Start',
    listenPrompt: 'Listen',
    backToHome: 'Go Back',
    finishAndReflect: 'I am Done',
    howDidThisFeel: 'How did you feel doing this?',
    saveReflection: 'Save',
    nonDiagnosticBanner:
      'LUMA CARE helps older adults enjoy calm daily moments with family and caregivers. It is not a medical test or treatment.',
    largeTextLabel: 'Bigger Text',
    highContrastLabel: 'Clear Colors',
    calmVoiceLabel: 'Slow Voice',
    aboutMinutes: (minutes) => `About ${minutes} min`,
    pickedByFamily: 'Picked by Family',
    okayLabel: 'Okay',
    sessionSavedLogged: (name, title) =>
      `Thank you, ${name}. Your note for "${title}" is saved.`,
    sessionSavedUnlogged: (name, title) =>
      `Thank you, ${name}. We hope you enjoyed "${title}".`,
    moodLabels: {
      happy: 'Happy',
      calm: 'Calm',
      tired: 'Tired',
      low_sad: 'Low / Sad',
      not_good: 'Not Good',
      peaceful: 'Calm',
      joyful: 'Happy',
      curious: 'Good',
    },
    interestLabels: {
      'Classical Music': 'Classical Music',
      'Gardening & Nature': 'Gardening & Nature',
      'Home Cooking': 'Home Cooking',
      'Family Stories': 'Family Stories',
      'Poetry & Proverbs': 'Poetry & Proverbs',
      'Visual Arts': 'Visual Arts',
      'Morning Routines': 'Morning Routines',
      'Quiet Meditation': 'Quiet Meditation',
    },
    categoryNames: {
      word_association: 'Words & Sayings',
      reminiscence: 'Memories & Stories',
      music_rhythm: 'Music & Sounds',
      visual_matching: 'Match the Flowers',
      daily_sequencing: 'Daily Steps',
      mindful_breathing: 'Calm Breathing',
    },
    categoryDescriptions: {
      word_association: 'Finish warm, familiar sayings at your own gentle pace.',
      reminiscence: 'Look at peaceful veranda and garden scenes and recall happy moments.',
      music_rhythm: 'Listen to soothing classical notes and tap along whenever you like.',
      visual_matching: 'Find two flower pictures that look the same. No rush at all.',
      daily_sequencing: 'Put simple, familiar steps for making morning tea in order.',
      mindful_breathing: 'Take slow, soft breaths to feel calm and settled.',
    },
    reasonTemplates: {
      interestMatch: (interests) => `You enjoy ${interests}.`,
      caregiverPinned: 'Your family picked this warmly for you today.',
      enjoyedHistory: 'You felt happy and relaxed doing this before.',
      varietyBalance: 'Something fresh and pleasant to enjoy today.',
      gentlePace: 'Nice and calm for your natural pace.',
    },
    playerUi: {
      optionalNoteLabel: 'Add a short note if you like (optional)',
      optionalNotePlaceholder: 'Write any happy memory or thought...',
      goodTrySaying: (answer) => `Good try! The familiar saying goes: "${answer}".`,
      tryAnotherOne: 'Try Another One',
      writeMemoryLabel: 'Share a memory if you feel like it (optional)',
      writeMemoryPlaceholder: 'Type a short memory here...',
      seeNextScene: 'See Next Scene',
      tapSoftNoteTitle: 'Tap a Soft Note',
      tapSoftNoteDesc: 'Press any note below to hear a warm classical sound.',
      playFullTune: 'Play Gentle Tune',
      tapsLabel: 'Taps',
      flowerMatchPrompt: 'Tap two flowers that look the same. Take your time.',
      flowerMatchedDone: 'Well done! You matched all the lovely flowers.',
      flowerNames: {
        marigold: 'Marigold',
        lotus: 'Lotus',
        hibiscus: 'Hibiscus',
        jasmine: 'Jasmine',
        rose: 'Rose',
        sunflower: 'Sunflower',
      },
      flowerGentleHint: 'Take your time — here is a gentle golden glow for the matching flower.',
      musicSoundboardTab: 'No-Wrong-Notes Soundboard',
      musicCallEchoTab: 'Call & Echo Turns',
      musicAmbientHumOn: 'Soft Hum: On',
      musicAmbientHumOff: 'Soft Hum: Off',
      musicCallListen: 'Listen softly...',
      musicCallYourTurn: 'Your turn — tap any glowing sound you like',
      musicCallWellDone: 'Lovely! Every sound you played fits together peacefully.',
      musicCallPlayNext: 'Play Another Melody',
      musicPads: {
        drum: 'Gentle Drum',
        chime: 'Warm Chime',
        harp: 'Soft Harp',
        rain_stick: 'Rain Stick',
        singing_bowl: 'Singing Bowl',
      },
      sequencePrompt: 'Tap the four simple steps in order from 1 to 4.',
      startOver: 'Start Over',
      breatheIn: 'Breathe In',
      holdSoftly: 'Hold Softly',
      breatheOut: 'Breathe Out',
      pauseLabel: 'Pause',
      continueLabel: 'Continue',
      breatheVoiceCue: 'Breathe in slowly. Hold gently for a moment. Now breathe out softly.',
    },
    companionUi: {
      title: 'Talk with Luma',
      subtitle: 'Whenever you feel quiet or alone, tap to chat gently with Luma in your own language.',
      tapToTalk: 'Tap to Talk',
      listeningNow: 'Listening...',
      typePlaceholder: 'Or write a short message here...',
      sendButton: 'Send',
      youLabel: 'You',
      lumaLabel: 'Luma',
      voiceNotSupported: 'Voice mic unavailable here — you can tap any friendly prompt or type below.',
      quickPrompts: [
        'I feel a bit lonely right now',
        'Tell me something peaceful',
        'What can I enjoy today?',
        'Let us remember morning tea',
      ],
    },
  },
  hi: {
    brandName: 'LUMA CARE',
    navPatient: 'बुज़ुर्ग साथी',
    navCaregiver: 'परिवार / देखभाल',
    navDoctor: 'डॉक्टर',
    navArchitecture: 'आर्किटेक्चर',
    navAcademic: 'रिपोर्ट',
    voiceReadPage: 'सुनें',
    voiceStopReading: 'रोकें',
    greetingPrefix: 'नमस्ते',
    gentleSubtitle:
      'बिल्कुल आराम से बैठिए। आज जो मन करे, वही कीजिए। यहाँ कोई जल्दी नहीं है, और कोई गलत जवाब नहीं होता।',
    chosenForTodayTitle: 'आज आपके मन के मुताबिक',
    whyThisActivity: 'यह आपको क्यों अच्छा लग सकता है',
    allCategoriesTitle: 'आज के लिए प्यारे और आसान काम',
    startActivity: 'शुरू करें',
    listenPrompt: 'सुनें',
    backToHome: 'वापस चलें',
    finishAndReflect: 'हो गया',
    howDidThisFeel: 'यह करके आपको कैसा लगा?',
    saveReflection: 'सहेज लें',
    nonDiagnosticBanner:
      'LUMA CARE परिवार के साथ रोज़ाना की खुशी और मन बहलाने के लिए है। यह कोई डॉक्टरी जाँच या इलाज नहीं है।',
    largeTextLabel: 'बड़े अक्षर',
    highContrastLabel: 'साफ़ रंग',
    calmVoiceLabel: 'धीमी आवाज़',
    aboutMinutes: (minutes) => `लगभग ${minutes} मिनट`,
    pickedByFamily: 'परिवार की पसंद',
    okayLabel: 'ठीक है',
    sessionSavedLogged: (name, title) =>
      `धन्यवाद, ${name} जी। "${title}" की आपकी याद सहेज ली गई है।`,
    sessionSavedUnlogged: (name, title) =>
      `धन्यवाद, ${name} जी। आशा है आपको "${title}" करके अच्छा लगा।`,
    moodLabels: {
      happy: 'खुश',
      calm: 'शांत',
      tired: 'थका हुआ',
      low_sad: 'उदास / मन भारी',
      not_good: 'ठीक नहीं लग रहा',
      peaceful: 'शांत',
      joyful: 'खुश',
      curious: 'अच्छा लगा',
    },
    interestLabels: {
      'Classical Music': 'शास्त्रीय संगीत',
      'Gardening & Nature': 'बागवानी और प्रकृति',
      'Home Cooking': 'घर का खाना और चाय',
      'Family Stories': 'परिवार की कहानियाँ',
      'Poetry & Proverbs': 'कविता और कहावतें',
      'Visual Arts': 'रंग और चित्रकला',
      'Morning Routines': 'सुबह की दिनचर्या',
      'Quiet Meditation': 'शांत ध्यान और प्रार्थना',
    },
    categoryNames: {
      word_association: 'प्यारी कहावतें और बातें',
      reminiscence: 'पुरानी यादें और बातें',
      music_rhythm: 'मीठे सुर और संगीत',
      visual_matching: 'एक जैसे फूल मिलाएँ',
      daily_sequencing: 'रोज़मर्रा के आसान कदम',
      mindful_breathing: 'शांति से साँस लें',
    },
    categoryDescriptions: {
      word_association: 'जानी-पहचानी बातें और कहावतें आराम से पूरी कीजिए।',
      reminiscence: 'घर-आँगन और बगीचे के दृश्य देखकर प्यारी पुरानी बातें याद कीजिए।',
      music_rhythm: 'मीठे सुर सुनिए और मन करे तो आराम से साथ में थाप दीजिए।',
      visual_matching: 'एक जैसे दिखने वाले दो प्यारे फूलों को आराम से मिलाइए।',
      daily_sequencing: 'सुबह की गरम चाय बनाने के आसान कदम एक-एक करके चुनिए।',
      mindful_breathing: 'मन को हल्का और शांत रखने के लिए धीमे-धीमे साँस लीजिए।',
    },
    reasonTemplates: {
      interestMatch: (interests) => `आपको ${interests} बहुत पसंद है।`,
      caregiverPinned: 'आज आपके अपनों ने प्यार से यह आपके लिए चुना है।',
      enjoyedHistory: 'पिछली बार इसे करके आपको काफी अच्छा लगा था।',
      varietyBalance: 'आज थोड़ा नया और मन को भाने वाला कुछ करते हैं।',
      gentlePace: 'आपकी आरामदेह रफ़्तार के लिए बिल्कुल सही।',
    },
    playerUi: {
      optionalNoteLabel: 'मन करे तो छोटी सी बात लिखें (ज़रूरी नहीं)',
      optionalNotePlaceholder: 'कोई अच्छी याद या बात यहाँ लिख सकते हैं...',
      goodTrySaying: (answer) => `बहुत अच्छा प्रयास! सही बात है: "${answer}"।`,
      tryAnotherOne: 'एक और देखें',
      writeMemoryLabel: 'चाहें तो कोई पुरानी याद लिखें (ज़रूरी नहीं)',
      writeMemoryPlaceholder: 'यहाँ अपनी बात लिखें...',
      seeNextScene: 'अगला दृश्य देखें',
      tapSoftNoteTitle: 'मीठा सुर चुनें',
      tapSoftNoteDesc: 'नीचे किसी भी खाने को दबाकर शांत संगीत सुनें।',
      playFullTune: 'पूरी धुन सुनें',
      tapsLabel: 'थाप',
      flowerMatchPrompt: 'एक जैसे दिखने वाले दो फूल चुनिए। कोई जल्दी नहीं है।',
      flowerMatchedDone: 'शाबाश! आपने सारे प्यारे फूल मिला लिए।',
      flowerNames: {
        marigold: 'गेंदा',
        lotus: 'कमल',
        hibiscus: 'गुड़हल',
        jasmine: 'चमेली',
        rose: 'गुलाब',
        sunflower: 'सूरजमुखी',
      },
      flowerGentleHint: 'कोई जल्दी नहीं — देखिए, मिलता-जुलता फूल हल्की सुनहरी चमक के साथ दिख रहा है।',
      musicSoundboardTab: 'बिना गलती वाला संगीत बोर्ड',
      musicCallEchoTab: 'सुनें और दोहराएँ',
      musicAmbientHumOn: 'धीमी गूँज: चालू',
      musicAmbientHumOff: 'धीमी गूँज: बंद',
      musicCallListen: 'आराम से सुनिए...',
      musicCallYourTurn: 'अब आपकी बारी — जो सुर मन करे, उसे दबाइए',
      musicCallWellDone: 'बहुत सुंदर! हर सुर आपस में मीठे ढंग से मिल गया।',
      musicCallPlayNext: 'अगली धुन सुनें',
      musicPads: {
        drum: 'मीठा तबला',
        chime: 'घंटी की झंकार',
        harp: 'कोमल वीणा',
        rain_stick: 'बारिश की सरसराहट',
        singing_bowl: 'शांति कटोरा',
      },
      sequencePrompt: 'नीचे दिए चार आसान कदमों को 1 से 4 के क्रम में दबाइए।',
      startOver: 'फिर से शुरू करें',
      breatheIn: 'साँस अंदर लें',
      holdSoftly: 'हल्का रुकें',
      breatheOut: 'साँस बाहर छोड़ें',
      pauseLabel: 'रुकें',
      continueLabel: 'जारी रखें',
      breatheVoiceCue: 'धीरे से साँस अंदर लें। पल भर आराम से रुकें। अब धीरे-धीरे साँस बाहर छोड़ें।',
    },
    companionUi: {
      title: 'लुमा से बात करें',
      subtitle: 'जब भी आप अकेला महसूस करें या बात करने का मन हो, लुमा से अपनी भाषा में प्यार से बात करें।',
      tapToTalk: 'बोलने के लिए दबाएँ',
      listeningNow: 'सुन रही हूँ...',
      typePlaceholder: 'या यहाँ अपनी बात लिखें...',
      sendButton: 'भेजें',
      youLabel: 'आप',
      lumaLabel: 'लुमा',
      voiceNotSupported: 'यहाँ माइक उपलब्ध नहीं है — आप नीचे दिए विकल्प चुन सकते हैं या लिख सकते हैं।',
      quickPrompts: [
        'अभी थोड़ा अकेला लग रहा है',
        'मुझे कोई शांत कहानी सुनाओ',
        'आज क्या अच्छा कर सकते हैं?',
        'सुबह की चाय की यादें सुनाओ',
      ],
    },
  },
  bn: {
    brandName: 'LUMA CARE',
    navPatient: 'প্রবীণ সাথী',
    navCaregiver: 'পরিবার / যত্নকারী',
    navDoctor: 'ডাক্তার',
    navArchitecture: 'আর্কিটেকচার',
    navAcademic: 'রিপোর্ট',
    voiceReadPage: 'শুনুন',
    voiceStopReading: 'থামান',
    greetingPrefix: 'নমস্কার',
    gentleSubtitle:
      'একদম তাড়াহুড়ো নেই, ধীরে সুস্থে সময় নিন। আজ যেটা করতে মন চায়, সেটাই বেছে নিন। এখানে কোনো ভুল-ঠিক নেই।',
    chosenForTodayTitle: 'আজ আপনার জন্য সুন্দর একটি কাজ',
    whyThisActivity: 'কেন এটি আপনার ভালো লাগতে পারে',
    allCategoriesTitle: 'আজকের সহজ ও আনন্দের কাজ',
    startActivity: 'শুরু করি',
    listenPrompt: 'শুনুন',
    backToHome: 'ফিরে যান',
    finishAndReflect: 'হয়ে গেছে',
    howDidThisFeel: 'এটি করে আপনার কেমন লাগলো?',
    saveReflection: 'রেখে দিন',
    nonDiagnosticBanner:
      'LUMA CARE পরিবারের সাথে প্রতিদিনের আনন্দ ও গল্প করার জন্য তৈরি। এটি কোনো ডাক্তারি পরীক্ষা বা চিকিৎসা নয়।',
    largeTextLabel: 'বড় লেখা',
    highContrastLabel: 'স্পষ্ট রঙ',
    calmVoiceLabel: 'ধীর কণ্ঠ',
    aboutMinutes: (minutes) => `প্রায় ${minutes} মিনিট`,
    pickedByFamily: 'পরিবারের পছন্দ',
    okayLabel: 'ঠিক আছে',
    sessionSavedLogged: (name, title) =>
      `ধন্যবাদ, ${name}। "${title}" নিয়ে আপনার কথাটি রাখা হয়েছে।`,
    sessionSavedUnlogged: (name, title) =>
      `ধন্যবাদ, ${name}। আশা করি "${title}" আপনার ভালো লেগেছে।`,
    moodLabels: {
      happy: 'খুশি',
      calm: 'শান্ত',
      tired: 'ক্লান্ত',
      low_sad: 'মন খারাপ / উদাস',
      not_good: 'ভালো লাগছে না',
      peaceful: 'শান্ত',
      joyful: 'খুশি',
      curious: 'ভালো লাগলো',
    },
    interestLabels: {
      'Classical Music': 'শাস্ত্রীয় সংগীত',
      'Gardening & Nature': 'বাগান ও প্রকৃতি',
      'Home Cooking': 'ঘরের রান্না ও চা',
      'Family Stories': 'পরিবারের গল্প',
      'Poetry & Proverbs': 'কবিতা ও প্রবাদ',
      'Visual Arts': 'ছবি আঁকা ও শিল্প',
      'Morning Routines': 'সকালের অভ্যাস',
      'Quiet Meditation': 'নীরব ধ্যান ও শান্তি',
    },
    categoryNames: {
      word_association: 'চেনা কথা ও প্রবাদ',
      reminiscence: 'পুরোনো দিনের গল্প',
      music_rhythm: 'মিষ্টি সুর ও তাল',
      visual_matching: 'একই ফুল মেলানো',
      daily_sequencing: 'সকালের কাজের ধাপ',
      mindful_breathing: 'শান্ত হয়ে শ্বাস নেওয়া',
    },
    categoryDescriptions: {
      word_association: 'নিজের মতো করে সহজ ও চেনা কথাগুলো গুছিয়ে শেষ করুন।',
      reminiscence: 'বাড়ি ও বাগানের ছবি দেখে পুরোনো দিনের মিষ্টি কথা মনে করুন।',
      music_rhythm: 'সুরেলা বাজনা শুনুন আর ইচ্ছে হলে হাতে হালকা তাল দিন।',
      visual_matching: 'একই রকম দেখতে দুটি ফুলের ছবি ধীরে ধীরে খুঁজে মেলান।',
      daily_sequencing: 'সকালের চা বানানোর সহজ ধাপগুলো পরপর সাজিয়ে নিন।',
      mindful_breathing: 'মনটাকে শান্ত ও হালকা করতে আস্তে আস্তে শ্বাস নিন।',
    },
    reasonTemplates: {
      interestMatch: (interests) => `আপনার ${interests} খুব ভালো লাগে।`,
      caregiverPinned: 'আজ আপনার বাড়ির লোকজন ভালোবেসে এটি আপনার জন্য বেছে দিয়েছেন।',
      enjoyedHistory: 'আগের দিন এটি করে আপনার বেশ ভালো লেগেছিল।',
      varietyBalance: 'আজ একটু নতুন আর হালকা কিছু করা যাক।',
      gentlePace: 'আপনার আরামদায়ক সময়ের জন্য এটি একদম মানানসই।',
    },
    playerUi: {
      optionalNoteLabel: 'ইচ্ছে হলে ছোট একটি কথা লিখুন (বাধ্যতামূলক নয়)',
      optionalNotePlaceholder: 'কোনো সুন্দর স্মৃতি বা মনের কথা লিখতে পারেন...',
      goodTrySaying: (answer) => `খুব সুন্দর চেষ্টা! চেনা কথাটি হলো: "${answer}"।`,
      tryAnotherOne: 'আরেকটি দেখুন',
      writeMemoryLabel: 'মনে পড়লে কোনো পুরোনো গল্প লিখুন (ইচ্ছে হলে)',
      writeMemoryPlaceholder: 'এখানে ছোট করে লিখুন...',
      seeNextScene: 'পরের ছবি দেখুন',
      tapSoftNoteTitle: 'মিষ্টি সুর ছুঁয়ে দেখুন',
      tapSoftNoteDesc: 'নিচের যেকোনো সুরে টোকা দিয়ে শান্ত বাজনা শুনুন।',
      playFullTune: 'পুরো সুর শুনুন',
      tapsLabel: 'তাল',
      flowerMatchPrompt: 'একই রকম দেখতে দুটি ফুল বেছে নিন। তাড়াহুড়োর দরকার নেই।',
      flowerMatchedDone: 'বাহ, খুব সুন্দর! আপনি সবগুলো ফুল মিলিয়ে ফেলেছেন।',
      flowerNames: {
        marigold: 'গাঁদা ফুল',
        lotus: 'পদ্ম ফুল',
        hibiscus: 'জবা ফুল',
        jasmine: 'বেলি ফুল',
        rose: 'গোলাপ ফুল',
        sunflower: 'সূর্যমুখী',
      },
      flowerGentleHint: 'তাড়াহুড়ো নেই — দেখুন, একই রকম ফুলটিতে হালকা সোনালি আলো জ্বলছে।',
      musicSoundboardTab: 'সহজ সুরের বোর্ড',
      musicCallEchoTab: 'শুনুন ও বাজান',
      musicAmbientHumOn: 'মৃদু তানপুরা: চালু',
      musicAmbientHumOff: 'মৃদু তানপুরা: বন্ধ',
      musicCallListen: 'মন দিয়ে শুনুন...',
      musicCallYourTurn: 'এবার আপনার পালা — যেকোনো সুরে টোকা দিন',
      musicCallWellDone: 'দারুণ হয়েছে! আপনার প্রতিটি সুর ভারী মিষ্টি লেগেছে।',
      musicCallPlayNext: 'আরেকটি সুর শুনুন',
      musicPads: {
        drum: 'মিষ্টি তবলা',
        chime: 'মৃদু ঘণ্টাধ্বনি',
        harp: 'সুরেলা বীণা',
        rain_stick: 'বৃষ্টির রিমঝিম',
        singing_bowl: 'শান্তি বাটি',
      },
      sequencePrompt: 'সহজ চারটি ধাপ ১ থেকে ৪ পর্যন্ত পরপর ছুঁয়ে সাজান।',
      startOver: 'আবার শুরু করুন',
      breatheIn: 'শ্বাস নিন',
      holdSoftly: 'একটু থামুন',
      breatheOut: 'শ্বাস ছাড়ুন',
      pauseLabel: 'থামুন',
      continueLabel: 'চালিয়ে যান',
      breatheVoiceCue: 'ধীরে ধীরে শ্বাস নিন। একটু শান্ত হয়ে থামুন। এবার আস্তে আস্তে শ্বাস ছাড়ুন।',
    },
    companionUi: {
      title: 'লুমার সাথে কথা বলুন',
      subtitle: 'যখন একা লাগবে বা একটু গল্প করতে ইচ্ছে করবে, নিজের ভাষায় লুমার সাথে কথা বলুন।',
      tapToTalk: 'কথা বলতে চাপুন',
      listeningNow: 'শুনছি...',
      typePlaceholder: 'অথবা এখানে ছোট কিছু লিখুন...',
      sendButton: 'পাঠান',
      youLabel: 'আপনি',
      lumaLabel: 'লুমা',
      voiceNotSupported: 'মাইক চালু করা যায়নি — নিচের যেকোনো কথায় চাপুন বা লিখে পাঠান।',
      quickPrompts: [
        'এখন একটু একা লাগছে',
        'একটি শান্ত গল্প বলো তো',
        'আজ কী করলে ভালো লাগবে?',
        'সকালের চায়ের কথা মনে করাও',
      ],
    },
  },
  ta: {
    brandName: 'LUMA CARE',
    navPatient: 'மூத்தோர் அறை',
    navCaregiver: 'குடும்பம் / பராமரிப்பு',
    navDoctor: 'மருத்துவர்',
    navArchitecture: 'கட்டமைப்பு',
    navAcademic: 'அறிக்கை',
    voiceReadPage: 'கேளுங்கள்',
    voiceStopReading: 'நிறுத்து',
    greetingPrefix: 'வணக்கம்',
    gentleSubtitle:
      'அவசரமே இல்லை, மெதுவாக நேரத்தை எடுத்துக்கொள்ளுங்கள். இன்று உங்களுக்குப் பிடித்ததைச் செய்யலாம். இதில் தவறு என்பதே இல்லை.',
    chosenForTodayTitle: 'இன்று உங்களுக்காக அன்புடன் தேர்ந்தெடுத்தது',
    whyThisActivity: 'இது உங்களுக்கு ஏன் பிடிக்கலாம்',
    allCategoriesTitle: 'இன்று மகிழ்ச்சியாகச் செய்ய எளியவை',
    startActivity: 'தொடங்கலாம்',
    listenPrompt: 'கேளுங்கள்',
    backToHome: 'திரும்பு',
    finishAndReflect: 'முடித்துவிட்டேன்',
    howDidThisFeel: 'இதைச் செய்தபோது உங்களுக்கு எப்படி இருந்தது?',
    saveReflection: 'சேமி',
    nonDiagnosticBanner:
      'LUMA CARE குடும்பத்துடன் அன்றாடம் மகிழ்ச்சியாகப் பொழுதைக் கழிக்க உதவுகிறது. இது மருத்துவப் பரிசோதனையோ சிகிச்சையோ அல்ல.',
    largeTextLabel: 'பெரிய எழுத்து',
    highContrastLabel: 'தெளிவான நிறம்',
    calmVoiceLabel: 'மெதுவான குரல்',
    aboutMinutes: (minutes) => `சுமார் ${minutes} நிமிடம்`,
    pickedByFamily: 'குடும்பத்தின் தேர்வு',
    okayLabel: 'சரி',
    sessionSavedLogged: (name, title) =>
      `நன்றி, ${name}. "${title}" பற்றிய உங்கள் குறிப்பு சேமிக்கப்பட்டது.`,
    sessionSavedUnlogged: (name, title) =>
      `நன்றி, ${name}. "${title}" உங்களுக்கு மகிழ்ச்சி அளித்திருக்கும் என நம்புகிறோம்.`,
    moodLabels: {
      happy: 'மகிழ்ச்சி',
      calm: 'அமைதி',
      tired: 'களைப்பாக உள்ளது',
      low_sad: 'சோர்வு / வருத்தம்',
      not_good: 'சரியாக இல்லை',
      peaceful: 'அமைதி',
      joyful: 'மகிழ்ச்சி',
      curious: 'நன்றாக இருந்தது',
    },
    interestLabels: {
      'Classical Music': 'செவ்வியல் இசை',
      'Gardening & Nature': 'தோட்டக்கலையும் இயற்கையும்',
      'Home Cooking': 'வீட்டுச் சமையலும் தேநீரும்',
      'Family Stories': 'குடும்பக் கதைகள்',
      'Poetry & Proverbs': 'கவிதையும் பழமொழியும்',
      'Visual Arts': 'ஓவியமும் கைவண்ணமும்',
      'Morning Routines': 'காலைப் பழக்கங்கள்',
      'Quiet Meditation': 'அமைதியான தியானம்',
    },
    categoryNames: {
      word_association: 'சொற்களும் பழமொழிகளும்',
      reminiscence: 'பழைய இனிய நினைவுகள்',
      music_rhythm: 'இனிமையான இசையும் தாளமும்',
      visual_matching: 'ஒரே பூக்களைக் கண்டுபிடி',
      daily_sequencing: 'காலை நேரப் படிகள்',
      mindful_breathing: 'அமைதியான மூச்சுப் பயிற்சி',
    },
    categoryDescriptions: {
      word_association: 'பழக்கமான பழமொழிகளை உங்கள் இயல்பான வேகத்தில் நிறைவு செய்யுங்கள்.',
      reminiscence: 'வீட்டு முற்றம், தோட்டக் காட்சிகளைப் பார்த்து இனிய நினைவுகளைப் பகிருங்கள்.',
      music_rhythm: 'மென்மையான இசையைக் கேட்டு, விருப்பப்பட்டால் தாளம் தட்டி மகிழுங்கள்.',
      visual_matching: 'ஒரே மாதிரி இருக்கும் இரண்டு பூக்களைப் பொறுமையாகப் பொருத்துங்கள்.',
      daily_sequencing: 'காலை தேநீர் போடும் எளிய படிகளை வரிசையாகத் தேர்ந்தெடுங்கள்.',
      mindful_breathing: 'மனசுக்கு இதமாகவும் அமைதியாகவும் இருக்க மெதுவாக மூச்சு விடுங்கள்.',
    },
    reasonTemplates: {
      interestMatch: (interests) => `உங்களுக்கு ${interests} என்றால் மிகவும் பிடிக்கும்.`,
      caregiverPinned: 'உங்கள் குடும்பத்தினர் இன்று இதை அன்புடன் தேர்ந்தெடுத்துள்ளனர்.',
      enjoyedHistory: 'முன்பு இதைச் செய்தபோது நீங்கள் ரொம்பவும் மகிழ்ச்சியாக இருந்தீர்கள்.',
      varietyBalance: 'இன்று புதிதாகவும் சுலபமாகவும் இதை முயற்சி செய்யலாம்.',
      gentlePace: 'உங்கள் அமைதியான வேகத்திற்கு இது மிகவும் பொருத்தமானது.',
    },
    playerUi: {
      optionalNoteLabel: 'விருப்பப்பட்டால் ஒரு சிறிய குறிப்பு எழுதுங்கள் (கட்டாயமில்லை)',
      optionalNotePlaceholder: 'இனிய நினைவு அல்லது எண்ணத்தை இங்கே எழுதலாம்...',
      goodTrySaying: (answer) => `நல்ல முயற்சி! பழக்கமான சொற்றொடர்: "${answer}".`,
      tryAnotherOne: 'இன்னொன்று பார்க்கலாம்',
      writeMemoryLabel: 'நினைவுக்கு வந்ததை இங்கே எழுதலாம் (விருப்பமிருந்தால்)',
      writeMemoryPlaceholder: 'சிறிய நினைவை இங்கே எழுதுங்கள்...',
      seeNextScene: 'அடுத்த காட்சியைப் பார்',
      tapSoftNoteTitle: 'இனிய சுரத்தைத் தொடுங்கள்',
      tapSoftNoteDesc: 'கீழே உள்ள ஏதேனும் ஒரு கட்டத்தைத் தொட்டு அமைதியான இசையைக் கேளுங்கள்.',
      playFullTune: 'முழு மெட்டைக் கேளுங்கள்',
      tapsLabel: 'தாளங்கள்',
      flowerMatchPrompt: 'ஒரே மாதிரியாகத் தெரியும் இரண்டு பூக்களைத் தொடுங்கள். அவசரமில்லை.',
      flowerMatchedDone: 'மிக நன்று! எல்லா அழகான பூக்களையும் பொருத்திவிட்டீர்கள்.',
      flowerNames: {
        marigold: 'சாமந்தி',
        lotus: 'தாமரை',
        hibiscus: 'செம்பருத்தி',
        jasmine: 'மல்லிகை',
        rose: 'ரோஜா',
        sunflower: 'சூரியகாந்தி',
      },
      flowerGentleHint: 'அவசரமில்லை — இதோ பொருந்தும் பூ மென்மையான பொன்னிற ஒளியுடன் காட்டுகிறது.',
      musicSoundboardTab: 'தவறில்லாத இசைப் பலகை',
      musicCallEchoTab: 'கேட்டு இசையுங்கள்',
      musicAmbientHumOn: 'மென்மையான சுருதி: இயக்கம்',
      musicAmbientHumOff: 'மென்மையான சுருதி: நிறுத்தம்',
      musicCallListen: 'அமைதியாகக் கேளுங்கள்...',
      musicCallYourTurn: 'உங்கள் முறை — பிடித்த இசையைத் தொடுங்கள்',
      musicCallWellDone: 'மிக அழகு! நீங்கள் தொட்ட ஒவ்வொரு ஒலியும் இனிமையாகப் பொருந்தியது.',
      musicCallPlayNext: 'அடுத்த மெட்டைக் கேளுங்கள்',
      musicPads: {
        drum: 'மென்மையான மத்தளம்',
        chime: 'மணி ஓசை',
        harp: 'இனிய யாழ்',
        rain_stick: 'மழைத் தூறல்',
        singing_bowl: 'அமைதி கிண்ணம்',
      },
      sequencePrompt: 'எளிய நான்கு படிகளை 1 முதல் 4 வரை வரிசையாகத் தொடுங்கள்.',
      startOver: 'மீண்டும் தொடங்கு',
      breatheIn: 'மூச்சை உள்ளே இழு',
      holdSoftly: 'மெல்ல நிறுத்து',
      breatheOut: 'மூச்சை வெளியே விடு',
      pauseLabel: 'நிறுத்து',
      continueLabel: 'தொடரவும்',
      breatheVoiceCue: 'மெதுவாக மூச்சை உள்ளே இழுங்கள். ஒரு கணம் அமைதியாக இருங்கள். இப்போது மென்மையாக மூச்சை வெளியே விடுங்கள்.',
    },
    companionUi: {
      title: 'லூமாவுடன் பேசுங்கள்',
      subtitle: 'தனியாக இருக்கும்போதோ பேசத் தோன்றும்போதோ உங்கள் மொழியில் லூமாவுடன் அன்பாகப் பேசலாம்.',
      tapToTalk: 'பேசத் தொடுங்கள்',
      listeningNow: 'கேட்கிறேன்...',
      typePlaceholder: 'அல்லது இங்கே சிறிய செய்தி எழுதுங்கள்...',
      sendButton: 'அனுப்பு',
      youLabel: 'நீங்கள்',
      lumaLabel: 'லூமா',
      voiceNotSupported: 'இங்கே மைக் வசதி இல்லை — கீழே உள்ளவற்றைத் தொடலாம் அல்லது எழுதலாம்.',
      quickPrompts: [
        'இப்போது கொஞ்சம் தனிமையாக உள்ளது',
        'ஒரு அமைதியான கதை சொல்லு',
        'இன்று மகிழ்ச்சியாக என்ன செய்யலாம்?',
        'காலைத் தேநீர் நினைவுகளைப் பேசலாம்',
      ],
    },
  },
  kn: {
    brandName: 'LUMA CARE',
    navPatient: 'ಹಿರಿಯರ ವಿಭಾಗ',
    navCaregiver: 'ಕುಟುಂಬ / ಆರೈಕೆ',
    navDoctor: 'ವೈದ್ಯರು',
    navArchitecture: 'ವಿನ್ಯಾಸ',
    navAcademic: 'ವರದಿ',
    voiceReadPage: 'ಕೇಳಿ',
    voiceStopReading: 'ನಿಲ್ಲಿಸಿ',
    greetingPrefix: 'ನಮಸ್ಕಾರ',
    gentleSubtitle:
      'ಏನೂ ಆತುರವಿಲ್ಲ, ಆರಾಮಾಗಿ ಸಮಯ ತೆಗೆದುಕೊಳ್ಳಿ. ಇಂದು ನಿಮಗೆ ಖುಷಿ ಕೊಡುವ ಕೆಲಸವನ್ನು ಆರಿಸಿಕೊಳ್ಳಿ. ಇಲ್ಲಿ ತಪ್ಪು ಸರಿ ಎಂಬುದಿಲ್ಲ.',
    chosenForTodayTitle: 'ಇಂದು ನಿಮಗಾಗಿ ಪ್ರೀತಿಯಿಂದ ಆರಿಸಿದ ಚಟುವಟಿಕೆ',
    whyThisActivity: 'ಇದು ನಿಮಗೆ ಏಕೆ ಇಷ್ಟವಾಗಬಹುದು',
    allCategoriesTitle: 'ಇಂದು ಮಾಡಬಹುದಾದ ಸುಲಭ ಕೆಲಸಗಳು',
    startActivity: 'ಪ್ರಾರಂಭಿಸೋಣ',
    listenPrompt: 'ಕೇಳಿ',
    backToHome: 'ಹಿಂದಕ್ಕೆ ಹೋಗಿ',
    finishAndReflect: 'ಮುಗಿಯಿತು',
    howDidThisFeel: 'ಇದನ್ನು ಮಾಡಿದಾಗ ನಿಮಗೆ ಹೇಗೆ ಅನಿಸಿತು?',
    saveReflection: 'ಉಳಿಸಿ',
    nonDiagnosticBanner:
      'LUMA CARE ಕುಟುಂಬದವರೊಂದಿಗೆ ಪ್ರತಿದಿನ ಸಂತೋಷದಿಂದ ಸಮಯ ಕಳೆಯಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಇದು ಯಾವುದೇ ವೈದ್ಯಕೀಯ ಪರೀಕ್ಷೆ ಅಥವಾ ಚಿಕಿತ್ಸೆಯಲ್ಲ.',
    largeTextLabel: 'ದೊಡ್ಡ ಅಕ್ಷರ',
    highContrastLabel: 'ಸ್ಪಷ್ಟ ಬಣ್ಣ',
    calmVoiceLabel: 'ನಿಧಾನ ಧ್ವನಿ',
    aboutMinutes: (minutes) => `ಸುಮಾರು ${minutes} ನಿಮಿಷ`,
    pickedByFamily: 'ಕುಟುಂಬದ ಆಯ್ಕೆ',
    okayLabel: 'ಸರಿ',
    sessionSavedLogged: (name, title) =>
      `ಧನ್ಯವಾದಗಳು, ${name}. "${title}" ಕುರಿತ ನಿಮ್ಮ ನೆನಪನ್ನು ಉಳಿಸಲಾಗಿದೆ.`,
    sessionSavedUnlogged: (name, title) =>
      `ಧನ್ಯವಾದಗಳು, ${name}. "${title}" ನಿಮಗೆ ಸಂತೋಷ ತಂದಿದೆ ಎಂದು ಭಾವಿಸುತ್ತೇವೆ.`,
    moodLabels: {
      happy: 'ಸಂತೋಷ',
      calm: 'ಶಾಂತ',
      tired: 'ಸುಸ್ತು',
      low_sad: 'ಬೇಸರ / ಮನಸ್ಸು ಭಾರ',
      not_good: 'ಚೆನ್ನಾಗಿಲ್ಲ',
      peaceful: 'ಶಾಂತ',
      joyful: 'ಸಂತೋಷ',
      curious: 'ಚೆನ್ನಾಗಿತ್ತು',
    },
    interestLabels: {
      'Classical Music': 'ಶಾಸ್ತ್ರೀಯ ಸಂಗೀತ',
      'Gardening & Nature': 'ತೋಟಗಾರಿಕೆ ಮತ್ತು ಪ್ರಕೃತಿ',
      'Home Cooking': 'ಮನೆ ಅಡುಗೆ ಮತ್ತು ಚಹಾ',
      'Family Stories': 'ಕುಟುಂಬದ ಕಥೆಗಳು',
      'Poetry & Proverbs': 'ಕವಿತೆ ಮತ್ತು ಗಾದೆಗಳು',
      'Visual Arts': 'ಚಿತ್ರಕಲೆ ಮತ್ತು ಕರಕುಶಲ',
      'Morning Routines': 'ಮುಂಜಾನೆಯ ದಿನಚರಿ',
      'Quiet Meditation': 'ಶಾಂತ ಧ್ಯಾನ ಮತ್ತು ಪ್ರಾರ್ಥನೆ',
    },
    categoryNames: {
      word_association: 'ಪದಗಳು ಮತ್ತು ಗಾದೆ ಮಾತುಗಳು',
      reminiscence: 'ಹಳೆಯ ಸಿಹಿ ನೆನಪುಗಳು',
      music_rhythm: 'ಮಧುರ ಸಂಗೀತ ಮತ್ತು ತಾಳ',
      visual_matching: 'ಒಂದೇ ತರಹದ ಹೂವು ಹೊಂದಿಸಿ',
      daily_sequencing: 'ದಿನದ ಸರಳ ಹಂತಗಳು',
      mindful_breathing: 'ನೆಮ್ಮದಿಯ ಉಸಿರಾಟ',
    },
    categoryDescriptions: {
      word_association: 'ನಿಮಗೆ ಚೆನ್ನಾಗಿ ಗೊತ್ತಿರುವ ಗಾದೆ ಮಾತುಗಳನ್ನು ಆರಾಮಾಗಿ ಪೂರ್ಣಗೊಳಿಸಿ.',
      reminiscence: 'ಮನೆಯ ಅಂಗಳ ಮತ್ತು ತೋಟದ ಚಿತ್ರಗಳನ್ನು ನೋಡಿ ಸಿಹಿ ನೆನಪುಗಳನ್ನು ಮೆಲುಕು ಹಾಕಿ.',
      music_rhythm: 'ಇಂಪಾದ ಸಂಗೀತವನ್ನು ಕೇಳಿ, ಮನಸ್ಸು ಬಂದರೆ ಮೆಲ್ಲಗೆ ತಾಳ ಹಾಕಿ.',
      visual_matching: 'ಒಂದೇ ರೀತಿ ಕಾಣುವ ಎರಡು ಹೂವುಗಳನ್ನು ನಿಧಾನವಾಗಿ ಹುಡುಕಿ ಹೊಂದಿಸಿ.',
      daily_sequencing: 'ಬೆಳಗಿನ ಬಿಸಿ ಚಹಾ ಮಾಡುವ ಸುಲಭ ಹಂತಗಳನ್ನು ಒಂದಾದ ಮೇಲೊಂದರಂತೆ ಜೋಡಿಸಿ.',
      mindful_breathing: 'ಮನಸ್ಸಿಗೆ ನೆಮ್ಮದಿ ಮತ್ತು ಶಾಂತಿ ಸಿಗಲು ನಿಧಾನವಾಗಿ ಉಸಿರಾಡಿ.',
    },
    reasonTemplates: {
      interestMatch: (interests) => `ನಿಮಗೆ ${interests} ಎಂದರೆ ತುಂಬಾ ಇಷ್ಟ.`,
      caregiverPinned: 'ನಿಮ್ಮ ಕುಟುಂಬದವರು ಇಂದಿಗಾಗಿ ಇದನ್ನು ಪ್ರೀತಿಯಿಂದ ಆರಿಸಿದ್ದಾರೆ.',
      enjoyedHistory: 'ಹಿಂದೆ ಇದನ್ನು ಮಾಡಿದಾಗ ನಿಮಗೆ ತುಂಬಾ ಖುಷಿಯಾಗಿತ್ತು.',
      varietyBalance: 'ಇಂದು ಮನಸ್ಸಿಗೆ ಹಿತವಾಗುವ ಹೊಸದೊಂದನ್ನು ಪ್ರಯತ್ನಿಸೋಣ.',
      gentlePace: 'ನಿಮ್ಮ ಶಾಂತ ಮತ್ತು ನಿಧಾನದ ವೇಗಕ್ಕೆ ಇದು ಬಹಳ ಚೆನ್ನಾಗಿದೆ.',
    },
    playerUi: {
      optionalNoteLabel: 'ಇಷ್ಟವಿದ್ದರೆ ಚಿಕ್ಕದಾಗಿ ಏನಾದರೂ ಬರೆಯಿರಿ (ಕಡ್ಡಾಯವಲ್ಲ)',
      optionalNotePlaceholder: 'ನಿಮ್ಮ ಸಿಹಿ ನೆನಪು ಅಥವಾ ಮಾತನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...',
      goodTrySaying: (answer) => `ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ! ಪರಿಚಿತ ಮಾತು ಹೀಗಿದೆ: "${answer}".`,
      tryAnotherOne: 'ಇನ್ನೊಂದನ್ನು ನೋಡಿ',
      writeMemoryLabel: 'ನೆನಪಾದರೆ ಒಂದು ಸಿಹಿ ಮಾತನ್ನು ಬರೆಯಿರಿ (ಐಚ್ಛಿಕ)',
      writeMemoryPlaceholder: 'ಚಿಕ್ಕ ನೆನಪನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...',
      seeNextScene: 'ಮುಂದಿನ ಚಿತ್ರ ನೋಡಿ',
      tapSoftNoteTitle: 'ಮೃದುವಾದ ಸ್ವರ ಒತ್ತಿ',
      tapSoftNoteDesc: 'ಕೆಳಗಿನ ಯಾವುದೇ ಸ್ವರವನ್ನು ಒತ್ತಿ ಶಾಂತ ಸಂಗೀತವನ್ನು ಕೇಳಿ.',
      playFullTune: 'ಪೂರ್ತಿ ರಾಗ ಕೇಳಿ',
      tapsLabel: 'ತಾಳಗಳು',
      flowerMatchPrompt: 'ಒಂದೇ ರೀತಿ ಕಾಣುವ ಎರಡು ಹೂವುಗಳನ್ನು ನಿಧಾನವಾಗಿ ಆಯ್ಕೆ ಮಾಡಿ.',
      flowerMatchedDone: 'ಭೇಷ್! ನೀವು ಎಲ್ಲಾ ಸುಂದರ ಹೂವುಗಳನ್ನು ಹೊಂದಿಸಿದ್ದೀರಿ.',
      flowerNames: {
        marigold: 'ಚೆಂಡು ಹೂ',
        lotus: 'ಕಮಲ',
        hibiscus: 'ದಾಸವಾಳ',
        jasmine: 'ಮಲ್ಲಿಗೆ',
        rose: 'ಗುಲಾಬಿ',
        sunflower: 'ಸೂರ್ಯಕಾಂತಿ',
      },
      flowerGentleHint: 'ಆತುರವಿಲ್ಲ — ನೋಡಿ, ಹೊಂದಿಕೆಯಾಗುವ ಹೂವು ಮೃದುವಾದ ಚಿನ್ನದ ಬೆಳಕಿನಲ್ಲಿ ಕಾಣುತ್ತಿದೆ.',
      musicSoundboardTab: 'ತಪ್ಪಿಲ್ಲದ ಸಂಗೀತ ಫಲಕ',
      musicCallEchoTab: 'ಕೇಳಿ ಮತ್ತು ನುಡಿಸಿ',
      musicAmbientHumOn: 'ಮೃದು ತಂಬೂರಿ: ಚಾಲನೆ',
      musicAmbientHumOff: 'ಮೃದು ತಂಬೂರಿ: ನಿಲ್ಲಿಸಿದೆ',
      musicCallListen: 'ಮೆಲ್ಲಗೆ ಆಲಿಸಿ...',
      musicCallYourTurn: 'ಈಗ ನಿಮ್ಮ ಸರದಿ — ನಿಮಗಿಷ್ಟವಾದ ಸ್ವರ ಒತ್ತಿ',
      musicCallWellDone: 'ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ! ನೀವು ನುಡಿಸಿದ ಪ್ರತಿಯೊಂದು ಸ್ವರವೂ ಸುಂದರವಾಗಿ ಬೆರೆಯಿತು.',
      musicCallPlayNext: 'ಮತ್ತೊಂದು ರಾಗ ಕೇಳಿ',
      musicPads: {
        drum: 'ಮೃದು ತಬಲ',
        chime: 'ಘಂಟಾ ನಾದ',
        harp: 'ಇಂಪಾದ ವೀಣೆ',
        rain_stick: 'ಮಳೆಯ ಸದ್ದು',
        singing_bowl: 'ಶಾಂತಿ ಬಟ್ಟಲು',
      },
      sequencePrompt: 'ಕೆಳಗಿನ ನಾಲ್ಕು ಸರಳ ಹಂತಗಳನ್ನು 1 ರಿಂದ 4 ರ ಕ್ರಮದಲ್ಲಿ ಒತ್ತಿ.',
      startOver: 'ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ',
      breatheIn: 'ಉಸಿರು ಒಳಗೆ ತೆಗೆದುಕೊಳ್ಳಿ',
      holdSoftly: 'ಮೆಲ್ಲಗೆ ನಿಲ್ಲಿಸಿ',
      breatheOut: 'ಉಸಿರು ಹೊರಗೆ ಬಿಡಿ',
      pauseLabel: 'ನಿಲ್ಲಿಸಿ',
      continueLabel: 'ಮುಂದುವರಿಸಿ',
      breatheVoiceCue: 'ನಿಧಾನವಾಗಿ ಉಸಿರನ್ನು ಒಳಗೆ ತೆಗೆದುಕೊಳ್ಳಿ. ಕ್ಷಣಕಾಲ ಶಾಂತವಾಗಿ ನಿಲ್ಲಿಸಿ. ಈಗ ಮೆಲ್ಲಗೆ ಉಸಿರನ್ನು ಹೊರಗೆ ಬಿಡಿ.',
    },
    companionUi: {
      title: 'ಲುಮಾ ಜೊತೆ ಮಾತನಾಡಿ',
      subtitle: 'ನೀವು ಒಂಟಿಯಾಗಿರುವಾಗ ಅಥವಾ ಮಾತನಾಡಲು ಮನಸ್ಸಾದಾಗ ನಿಮ್ಮದೇ ಭಾಷೆಯಲ್ಲಿ ಲುಮಾ ಜೊತೆ ಪ್ರೀತಿಯಿಂದ ಮಾತನಾಡಿ.',
      tapToTalk: 'ಮಾತನಾಡಲು ಒತ್ತಿ',
      listeningNow: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ...',
      typePlaceholder: 'ಅಥವಾ ಇಲ್ಲಿ ಚಿಕ್ಕದಾಗಿ ಬರೆಯಿರಿ...',
      sendButton: 'ಕಳುಹಿಸಿ',
      youLabel: 'ನೀವು',
      lumaLabel: 'ಲುಮಾ',
      voiceNotSupported: 'ಇಲ್ಲಿ ಮೈಕ್ ಲಭ್ಯವಿಲ್ಲ — ಕೆಳಗಿನ ಆಯ್ಕೆಗಳನ್ನು ಒತ್ತಬಹುದು ಅಥವಾ ಬರೆಯಬಹುದು.',
      quickPrompts: [
        'ಈಗ ಸ್ವಲ್ಪ ಒಂಟಿತನ ಅನಿಸುತ್ತಿದೆ',
        'ನನಗೆ ಒಂದು ಶಾಂತವಾದ ಕಥೆ ಹೇಳು',
        'ಇಂದು ಖುಷಿಯಾಗಿ ಏನು ಮಾಡಬಹುದು?',
        'ಬೆಳಗಿನ ಚಹಾದ ನೆನಪುಗಳನ್ನು ಹಂಚಿಕೋ',
      ],
    },
  },
};
