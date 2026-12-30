import { ActivityCategoryMeta, InterestTag, LanguageCode } from '../types';

export const ALL_INTEREST_TAGS: InterestTag[] = [
  'Classical Music',
  'Gardening & Nature',
  'Home Cooking',
  'Family Stories',
  'Poetry & Proverbs',
  'Visual Arts',
  'Morning Routines',
  'Quiet Meditation',
];

export const ACTIVITY_CATEGORIES: ActivityCategoryMeta[] = [
  {
    id: 'word_association',
    relatedInterests: ['Poetry & Proverbs', 'Family Stories'],
    defaultDurationMinutes: 6,
    cognitiveFocusPlain: 'Language recall & familiar proverb completion',
    paceSuitability: ['gentle', 'moderate'],
  },
  {
    id: 'reminiscence',
    relatedInterests: ['Family Stories', 'Home Cooking', 'Gardening & Nature'],
    defaultDurationMinutes: 8,
    cognitiveFocusPlain: 'Autobiographical memory & sensory storytelling',
    paceSuitability: ['gentle', 'moderate'],
  },
  {
    id: 'music_rhythm',
    relatedInterests: ['Classical Music', 'Quiet Meditation'],
    defaultDurationMinutes: 6,
    cognitiveFocusPlain: 'Auditory recognition & soothing rhythm connection',
    paceSuitability: ['gentle', 'moderate'],
  },
  {
    id: 'visual_matching',
    relatedInterests: ['Gardening & Nature', 'Visual Arts'],
    defaultDurationMinutes: 7,
    cognitiveFocusPlain: 'Visual recognition & calm pattern pairing',
    paceSuitability: ['gentle', 'moderate'],
  },
  {
    id: 'daily_sequencing',
    relatedInterests: ['Morning Routines', 'Home Cooking'],
    defaultDurationMinutes: 6,
    cognitiveFocusPlain: 'Familiar daily step ordering & practical recall',
    paceSuitability: ['moderate', 'gentle'],
  },
  {
    id: 'mindful_breathing',
    relatedInterests: ['Quiet Meditation', 'Gardening & Nature'],
    defaultDurationMinutes: 5,
    cognitiveFocusPlain: 'Calm attention, grounding & relaxation',
    paceSuitability: ['gentle', 'moderate'],
  },
];

export interface WordAssociationPrompt {
  id: string;
  lead: Record<LanguageCode, string>;
  options: Record<LanguageCode, string[]>;
  comfortingMatchIndex: number;
  warmNote: Record<LanguageCode, string>;
}

export const WORD_PROMPTS: WordAssociationPrompt[] = [
  {
    id: 'wp-1',
    lead: {
      en: 'Morning rain brings the lovely scent of...',
      hi: 'सुबह की पहली बारिश में किस चीज़ की सौंधी खुशबू आती है...',
      bn: 'সকালের প্রথম বৃষ্টিতে কিসের মিষ্টি গন্ধ ভেসে আসে...',
      ta: 'காலை மழையில் எதன் இனிய மணம் வீசுகிறது...',
      kn: 'ಮುಂಜಾನೆಯ ಮೊದಲ ಮಳೆಯಲ್ಲಿ ಯಾವ ಸುವಾಸನೆ ಹರಡುತ್ತದೆ...',
    },
    options: {
      en: ['Wet earth & jasmine', 'Bicycle tires', 'Winter snow'],
      hi: ['भीगी मिट्टी और चमेली के फूल', 'लोहे की चाबी', 'बर्फ का पहाड़'],
      bn: ['ভেজা মাটি আর বেলি ফুল', 'লোহার তালা-চাবি', 'বরফের পাহাড়'],
      ta: ['ஈர மண்ணும் மல்லிகைப் பூவும்', 'இரும்புச் சாவி', 'பனி மலை'],
      kn: ['ತೇವವಾದ ಮಣ್ಣು ಮತ್ತು ಮಲ್ಲಿಗೆ ಹೂವು', 'ಕಬ್ಬಿಣದ ಬೀಗ', 'ಹಿಮದ ಬೆಟ್ಟ'],
    },
    comfortingMatchIndex: 0,
    warmNote: {
      en: 'The fragrance of wet earth and fresh jasmine always brings peaceful monsoon memories.',
      hi: 'भीगी मिट्टी और चमेली की महक सावन-भादों की प्यारी याद ताज़ा कर देती है।',
      bn: 'ভেজা মাটি আর বেলি ফুলের সুবাস বর্ষাকালের কত সুন্দর স্মৃতি মনে করিয়ে দেয়, তাই না?',
      ta: 'ஈர மண்ணும் மல்லிகையும் எப்போதுமே இனிமையான மழைக்கால நினைவுகளைத் தரும்.',
      kn: 'ಮಳೆ ಬಿದ್ದ ಮಣ್ಣು ಮತ್ತು ಮಲ್ಲಿಗೆಯ ಘಮವು ಮನಸ್ಸಿಗೆ ಎಷ್ಟೊಂದು ನೆಮ್ಮದಿ ತರುತ್ತದೆ ಅಲ್ಲವೇ.',
    },
  },
  {
    id: 'wp-2',
    lead: {
      en: 'Crushed cardamom and ginger simmered warmly in...',
      hi: 'कुटी हुई इलायची और अदरक किसमें उबलकर महक उठते हैं...',
      bn: 'থেঁতো করা এলাচ আর আদা কিসের মধ্যে ফোটালে দারুণ গন্ধ হয়...',
      ta: 'தட்டிய ஏலக்காயும் இஞ்சியும் எதில் சேர்ந்து கொதிக்கும்போது மணம் வரும்...',
      kn: 'ಜಜ್ಜಿದ ಏಲಕ್ಕಿ ಮತ್ತು ಶುಂಠಿ ಯಾವುದರಲ್ಲಿ ಕುದಿಯುವಾಗ ಘಮಘಮಿಸುತ್ತದೆ...',
    },
    options: {
      en: ['Evening spiced tea', 'Cold river water', 'Garden flower pots'],
      hi: ['शाम की गरमा-गरम मसाला चाय', 'नदी का ठंडा पानी', 'फूलों का गमला'],
      bn: ['বিকেলের গরম মসলা চা', 'নদীর ঠান্ডা জল', 'ফুলের টব'],
      ta: ['மாலை நேர சூடான மசாலா தேநீர்', 'குளிர்ந்த ஆற்று நீர்', 'பூந்தொட்டி'],
      kn: ['ಸಂಜೆಯ ಬಿಸಿ ಮಸಾಲೆ ಚಹಾ', 'ತಣ್ಣನೆಯ ನದಿ ನೀರು', 'ಹೂವಿನ ಕುಂಡ'],
    },
    comfortingMatchIndex: 0,
    warmNote: {
      en: 'A warm cup of cardamom tea always makes family conversations sweeter.',
      hi: 'इलायची-अदरक वाली गरम चाय के साथ अपनों की बातें और भी मीठी लगती हैं।',
      bn: 'এক কাপ গরম এলাচ-আদা চায়ের সাথে পরিবারের গল্পগুজব আরও জমে ওঠে।',
      ta: 'ஒரு கப் சூடான ஏலக்காய் தேநீர் குடும்பப் பேச்சுக்கு இனிமை சேர்க்கும்.',
      kn: 'ಬಿಸಿಯಾದ ಏಲಕ್ಕಿ ಚಹಾದ ಜೊತೆ ಮನೆಯವರ ಮಾತುಕತೆ ಇನ್ನಷ್ಟು ಸಿಹಿಯಾಗಿರುತ್ತದೆ.',
    },
  },
  {
    id: 'wp-3',
    lead: {
      en: 'Little drops of water together fill a...',
      hi: 'कहावत है कि बूँद-बूँद से भरता है...',
      bn: 'প্রবাদে আছে, বিন্দু বিন্দু জলেই গড়ে ওঠে...',
      ta: 'பழமொழியில் சொல்வது போல், சிறு துளி பெரு...',
      kn: 'ನಮ್ಮ ಹಿರಿಯರು ಹೇಳುವಂತೆ, ಹನಿ ಹನಿಗೂಡಿದರೆ...',
    },
    options: {
      en: ['Mighty ocean', 'Paper boat', 'Wooden chair'],
      hi: ['पूरा घड़ा और सागर', 'कागज़ की नाव', 'लकड़ी की कुर्सी'],
      bn: ['বিশাল সাগর', 'কাগজের নৌকা', 'কাঠের চেয়ার'],
      ta: ['வெள்ளம்', 'காகிதக் கப்பல்', 'மர நாற்காலி'],
      kn: ['ಹಳ್ಳ ಮತ್ತು ಸಾಗರ', 'ಕಾಗದದ ದೋಣಿ', 'ಮರದ ಕುರ್ಚಿ'],
    },
    comfortingMatchIndex: 0,
    warmNote: {
      en: 'A timeless saying passed gently from elders to children in every home.',
      hi: 'यह पुरानी कहावत हर घर में बड़े-बुज़ुर्गों से सुनते आए हैं—धैर्य की सुंदर सीख।',
      bn: 'এই সুন্দর প্রবাদটি আমাদের ছোটবেলা থেকে বড়দের মুখে শোনা চিরচেনা কথা।',
      ta: 'தலைமுறைகளாக நம் பெரியவர்கள் சொல்லித் தந்த அழகிய பழமொழி இது.',
      kn: 'ತಲೆಮಾರುಗಳಿಂದ ಹಿರಿಯರು ಪ್ರೀತಿಯಿಂದ ಹೇಳುತ್ತಾ ಬಂದ ಸುಂದರ ಗಾದೆ ಮಾತು ಇದು.',
    },
  },
];

export interface ReminiscenceScene {
  id: string;
  sceneIllustration: 'courtyard' | 'garden';
  title: Record<LanguageCode, string>;
  question: Record<LanguageCode, string>;
  gentleCues: Record<LanguageCode, string[]>;
}

export const REMINISCENCE_SCENES: ReminiscenceScene[] = [
  {
    id: 'rem-courtyard',
    sceneIllustration: 'courtyard',
    title: {
      en: 'Morning Veranda & Jasmine Bowl',
      hi: 'सुबह का आँगन और चमेली के फूल',
      bn: 'সকালের বারান্দা ও বেলি ফুলের সাজি',
      ta: 'காலை முற்றமும் மல்லிகைப் பூவும்',
      kn: 'ಮುಂಜಾನೆಯ ಅಂಗಳ ಮತ್ತು ಮಲ್ಲಿಗೆ ಹೂವು',
    },
    question: {
      en: 'What did peaceful mornings feel like in your childhood or family home?',
      hi: 'आपके मायके या घर में सुबह का समय कैसा हुआ करता था?',
      bn: 'আপনার ছোটবেলা বা বাড়ির সকালগুলো কেমন মিষ্টি ছিল বলুন তো?',
      ta: 'உங்கள் வீட்டில் காலைப் பொழுது எப்படியெல்லாம் இனிமையாக இருக்கும்?',
      kn: 'ನಿಮ್ಮ ಬಾಲ್ಯದ ಅಥವಾ ಮನೆಯ ಮುಂಜಾನೆಯ ಸಮಯ ಹೇಗಿರುತ್ತಿತ್ತು?',
    },
    gentleCues: {
      en: ['Fresh flowers in the courtyard', 'The aroma of morning tea or coffee', 'Warm sunlight on the veranda'],
      hi: ['आँगन में ताज़े खिले फूल', 'सुबह की चाय या कॉफ़ी की खुशबू', 'बरामदे में हल्की सुनहरी धूप'],
      bn: ['উঠোনে ফোটা তাজা ফুল', 'সকালের গরম চা বা কফির গন্ধ', 'বারান্দায় মিষ্টি রোদের আলো'],
      ta: ['முற்றத்தில் பூத்த புதிய பூக்கள்', 'காலை தேநீர் அல்லது காபி மணம்', 'தாழ்வாரத்தில் இளம் வெயில்'],
      kn: ['ಅಂಗಳದಲ್ಲಿ ತಾಜಾ ಹೂವುಗಳು', 'ಬೆಳಗಿನ ಚಹಾ ಅಥವಾ ಕಾಫಿ ಸುವಾಸನೆ', 'ಜಗಲಿಯ ಮೇಲೆ ಬೆಚ್ಚಗಿನ ಬಿಸಿಲು'],
    },
  },
  {
    id: 'rem-garden',
    sceneIllustration: 'garden',
    title: {
      en: 'Marigold & Hibiscus Balcony',
      hi: 'गेंदा, गुड़हल और तुलसी का बगीचा',
      bn: 'গাঁদা, জবা ও তুলসী গাছের বাগান',
      ta: 'சாமந்தி, செம்பருத்தி மற்றும் துளசித் தோட்டம்',
      kn: 'ಚೆಂಡು ಹೂ, ದಾಸವಾಳ ಮತ್ತು ತುಳಸಿ ತೋಟ',
    },
    question: {
      en: 'Which flowers or plants did you enjoy tending to most?',
      hi: 'आपको किन फूलों या पौधों की देखभाल करना सबसे ज़्यादा अच्छा लगता था?',
      bn: 'কোন ফুল বা গাছের যত্ন নিতে আপনার সবচেয়ে ভালো লাগতো?',
      ta: 'எந்தப் பூக்களையும் செடிகளையும் வளர்ப்பது உங்களுக்கு ரொம்பப் பிடிக்கும்?',
      kn: 'ನೀವು ಯಾವ ಹೂವು ಅಥವಾ ಗಿಡಗಳನ್ನು ಪ್ರೀತಿಯಿಂದ ಬೆಳೆಸುತ್ತಿದ್ದಿರಿ?',
    },
    gentleCues: {
      en: ['Marigolds during festivals', 'Watering plants at sunrise', 'Tulsi or curry leaves near the kitchen'],
      hi: ['त्योहारों पर गेंदे के पीले फूल', 'सुबह सवेरे पौधों को पानी देना', 'आँगन में तुलसी का पौधा'],
      bn: ['উৎসবের দিনে গাঁদা ফুলের মালা', 'ভোরে উঠে গাছে জল দেওয়া', 'তুলসী তলায় সন্ধ্যা প্রদীপ'],
      ta: ['பண்டிகை நாளில் சாமந்திப் பூக்கள்', 'விடியற்காலையில் செடிகளுக்குத் தண்ணீர் ஊற்றுவது', 'வீட்டு முற்றத்தில் துளசி மாடம்'],
      kn: ['ಹಬ್ಬದ ದಿನಗಳಲ್ಲಿ ಚೆಂಡು ಹೂವಿನ ಹಾರ', 'ಬೆಳಗ್ಗೆ ಎದ್ದು ಗಿಡಗಳಿಗೆ ನೀರು ಹಾಕುವುದು', 'ಮನೆಯ ಮುಂದೆ ತುಳಸಿ ಕಟ್ಟೆ'],
    },
  },
];

export interface SequenceActivitySet {
  id: string;
  title: Record<LanguageCode, string>;
  steps: { id: string; text: Record<LanguageCode, string> }[];
}

export const SEQUENCE_SETS: SequenceActivitySet[] = [
  {
    id: 'seq-tea',
    title: {
      en: 'Preparing Warm Morning Tea',
      hi: 'सुबह की बढ़िया अदरक-इलायची चाय बनाना',
      bn: 'সকালের সুগন্ধি চা বানানো',
      ta: 'காலை நேரச் சூடான தேநீர் தயாரித்தல்',
      kn: 'ಬೆಳಗಿನ ಬಿಸಿ ಚಹಾ ತಯಾರಿಸುವುದು',
    },
    steps: [
      {
        id: 's1',
        text: {
          en: 'Pour fresh water into the kettle',
          hi: 'सबसे पहले पतीले में साफ़ पानी डालें',
          bn: 'প্রথমে সসপ্যানে পরিষ্কার জল নিন',
          ta: 'முதலில் பாத்திரத்தில் சுத்தமான தண்ணீர் ஊற்றுங்கள்',
          kn: 'ಮೊದಲು ಪಾತ್ರೆಯಲ್ಲಿ ಶುದ್ಧವಾದ ನೀರು ಹಾಕಿ',
        },
      },
      {
        id: 's2',
        text: {
          en: 'Add crushed ginger, cardamom, and tea leaves',
          hi: 'फिर कुटी अदरक, इलायची और चायपत्ती डालें',
          bn: 'তারপর থেঁতো করা আদা, এলাচ আর চা পাতা দিন',
          ta: 'பிறகு தட்டிய இஞ்சி, ஏலக்காய் மற்றும் தேயிலை சேருங்கள்',
          kn: 'ನಂತರ ಜಜ್ಜಿದ ಶುಂಠಿ, ಏಲಕ್ಕಿ ಮತ್ತು ಚಹಾ ಪುಡಿ ಸೇರಿಸಿ',
        },
      },
      {
        id: 's3',
        text: {
          en: 'Add warm milk and let it simmer gently',
          hi: 'अब दूध डालकर धीमी आँच पर आराम से उबलने दें',
          bn: 'এবার দুধ মিশিয়ে হালকা আঁচে ফুটতে দিন',
          ta: 'இப்போது பால் சேர்த்து மிதமான தீயில் கொதிக்க விடுங்கள்',
          kn: 'ಈಗ ಹಾಲು ಸೇರಿಸಿ ಸಣ್ಣ ಉರಿಯಲ್ಲಿ ಚೆನ್ನಾಗಿ ಕುದಿಸಿ',
        },
      },
      {
        id: 's4',
        text: {
          en: 'Strain into cups and share with a smile',
          hi: 'कप में छानकर अपनों के साथ मुस्कुराकर पिएँ',
          bn: 'কাপে ছেঁকে হাসিমুখে সবার সাথে ভাগ করে নিন',
          ta: 'கோப்பையில் வடிகட்டிப் புன்னகையுடன் பரிமாறுங்கள்',
          kn: 'ಕಪ್‌ಗೆ ಸೋಸಿ ಮನೆಯವರೊಂದಿಗೆ ನಗುನಗುತ್ತಾ ಸವಿಯಿರಿ',
        },
      },
    ],
  },
];
