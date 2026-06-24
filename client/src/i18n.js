export const crops = [
  { id: 'Tomato', en: 'Tomato', hi: 'टमाटर' },
  { id: 'Chilli', en: 'Chilli', hi: 'मिर्च' },
  { id: 'Rice', en: 'Rice', hi: 'धान' },
  { id: 'Wheat', en: 'Wheat', hi: 'गेहूँ' },
  { id: 'Cotton', en: 'Cotton', hi: 'कपास' },
  { id: 'Vegetables', en: 'Mixed vegetables', hi: 'सब्ज़ियाँ' },
];

export const soilOptions = [
  { id: 'dry', en: 'Dry — cracks visible', hi: 'सूखी — दरारें दिखती हैं' },
  { id: 'normal', en: 'Normal — slightly moist', hi: 'ठीक — थोड़ी नम' },
  { id: 'wet', en: 'Wet — water on surface', hi: 'गीली — ऊपर पानी रुका है' },
];

export const waterOptions = [
  { id: 'today', en: 'Today', hi: 'आज' },
  { id: 'yesterday', en: 'Yesterday', hi: 'कल' },
  { id: 'few_days', en: '3+ days ago', hi: '3+ दिन पहले' },
  { id: 'unknown', en: "Don't remember", hi: 'याद नहीं' },
];

export const symptomOptions = [
  { id: 'yellow_leaves', en: 'Yellow leaves', hi: 'पीली पत्तियाँ' },
  { id: 'brown_spots', en: 'Brown/black spots', hi: 'भूरे/काले धब्बे' },
  { id: 'wilting', en: 'Plant drooping', hi: 'पौधा मुरझाया' },
  { id: 'curling', en: 'Curled leaves', hi: 'मुड़ी पत्तियाँ' },
  { id: 'holes', en: 'Holes in leaves', hi: 'पत्तियों में छेद' },
  { id: 'white_powder', en: 'White powder on leaves', hi: 'सफेद फफूंद' },
  { id: 'falling_leaves', en: 'Leaves falling', hi: 'पत्तियाँ गिर रही' },
  { id: 'no_fruit', en: 'Flowers but no fruit', hi: 'फूल आए, फल नहीं' },
];

export const t = {
  appName: { en: 'KrishiMitra', hi: 'कृषिमित्र' },
  tagline: { en: 'Your AI farming helper', hi: 'आपका AI कृषि सहायक' },
  heroTitle: { en: 'Photo bhejo, samadhan paao', hi: 'फोटो भेजो, समाधान पाओ' },
  heroSub: {
    en: 'No need to know soil science. Just take a photo, answer simple questions, get clear advice in Hindi and English.',
    hi: 'मिट्टी की जांच की जरूरत नहीं। बस फोटो लें, आसान सवालों के जवाब दें, Hindi और English में सलाह पाएँ।',
  },
  scan: { en: 'Scanner', hi: 'जांच' },
  history: { en: 'History', hi: 'इतिहास' },
  stepPhoto: { en: 'Plant photo or video', hi: 'पौधे की फोटो या वीडियो' },
  stepPhotoSub: { en: 'One clear photo in daylight works best', hi: 'दिन की रोशनी में साफ फोटो सबसे अच्छी' },
  takePhoto: { en: 'Take or choose photo', hi: 'फोटो लें या चुनें' },
  takeVideo: { en: 'Or choose a short video', hi: 'या छोटा वीडियो चुनें' },
  farmerName: { en: 'Your name', hi: 'आपका नाम' },
  stepCrop: { en: 'Which crop?', hi: 'कौन सी फसल?' },
  stepSoil: { en: 'How does the soil feel?', hi: 'मिट्टी कैसी लग रही है?' },
  stepWater: { en: 'When did you last water?', hi: 'आखिरी बार पानी कब दिया?' },
  stepSymptoms: { en: 'What problem do you see?', hi: 'क्या समस्या दिख रही है?' },
  stepSymptomsSub: { en: 'Tap all that apply (optional)', hi: 'जो भी हो, चुन लें (optional)' },
  stepDescribe: { en: 'Describe in your own words (optional)', hi: 'अपने शब्दों में बताएँ (optional)' },
  describePlaceholder: {
    en: 'Example: leaves turning yellow from bottom, small fruits falling...',
    hi: 'जैसे: नीचे से पत्तियाँ पीली, छोटे फल गिर रहे...',
  },
  weather: { en: 'Local weather', hi: 'स्थानीय मौसम' },
  useLocation: { en: 'Use my location for weather', hi: 'मौसम के लिए location use करें' },
  analyse: { en: 'Get solution', hi: 'समाधान पाएँ' },
  analysing: { en: 'Checking your plant…', hi: 'पौधा जांच रहे हैं…' },
  result: { en: 'Your result', hi: 'आपका परिणाम' },
  confidence: { en: 'confidence', hi: 'विश्वास' },
  whatToDo: { en: 'What to do now', hi: 'अभी क्या करें' },
  prevention: { en: 'How to prevent', hi: 'आगे कैसे बचें' },
  nutrient: { en: 'Nutrition advice', hi: 'खाद-पोषण सलाह' },
  fieldTips: { en: 'Field tips for you', hi: 'आपके लिए खेत की सलाह' },
  newScan: { en: 'New check', hi: 'नई जांच' },
  disclaimer: {
    en: 'This is screening guidance only. Always confirm with your Krishi Kendra before using chemicals or medicines.',
    hi: 'यह सिर्फ मार्गदर्शन है। दवा या chemical use से पहले कृषि केंद्र से जरूर पूछें।',
  },
  noHistory: { en: 'No checks yet', hi: 'अभी कोई जांच नहीं' },
  lang: { en: 'English', hi: 'हिंदी' },
};

export function pick(text, lang) {
  if (!text) return '';
  if (typeof text === 'string') return text;
  return text[lang] || text.en || '';
}
