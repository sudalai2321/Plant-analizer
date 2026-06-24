function item(category, level, title, titleHi, message, messageHi, reason) {
  return { category, level, title, titleHi, message, messageHi, reason };
}

const SYMPTOM_HINTS = {
  yellow_leaves: { en: 'yellow leaves', hi: 'पीली पत्तियाँ' },
  brown_spots: { en: 'brown spots', hi: 'भूरे धब्बे' },
  wilting: { en: 'wilting/drooping', hi: 'मुरझाना' },
  curling: { en: 'curling leaves', hi: 'मुड़ी पत्तियाँ' },
  holes: { en: 'holes in leaves', hi: 'पत्तियों में छेद' },
  white_powder: { en: 'white powder on leaves', hi: 'पत्तियों पर सफेद फफूंद' },
  falling_leaves: { en: 'leaves falling', hi: 'पत्तियाँ गिर रही हैं' },
  no_fruit: { en: 'flowers but no fruit', hi: 'फूल आए पर फल नहीं' },
};

function mapSoilFeel(feel) {
  if (feel === 'dry') return { moisture: 22, label: 'dry' };
  if (feel === 'wet') return { moisture: 82, label: 'wet' };
  return { moisture: 50, label: 'normal' };
}

export function createRecommendations({
  farmerAnswers = {},
  weather = {},
  prediction = 'Healthy',
  nutrientIssue = 'None detected',
}) {
  const { soilFeel = 'normal', lastWatered = 'unknown', symptoms = [], crop = 'Tomato', problemText = '' } = farmerAnswers;
  const soil = mapSoilFeel(soilFeel);
  const rainToday = Number(weather.rainToday || weather.precipitation || 0);
  const rainProbability = Number(weather.rainProbability || 0);
  const temperature = Number(weather.temperature);
  const humidity = Number(weather.humidity);
  const recommendations = [];

  // Water advice — plain language
  if (rainToday >= 2 || rainProbability >= 70) {
    recommendations.push(
      item(
        'water',
        'good',
        'No watering needed today',
        'आज पानी देने की जरूरत नहीं',
        'Rain is expected or already fell. Check soil with your finger — if wet below surface, skip watering.',
        'बारिश हो रही है या होगी। उंगली से मिट्टी दबाकर देखें — अगर नीचे गीली है तो पानी न दें।',
        `Rain ${rainToday} mm, chance ${rainProbability}%`,
      ),
    );
  } else if (soilFeel === 'dry' && lastWatered !== 'today') {
    recommendations.push(
      item(
        'water',
        'warning',
        'Give water today',
        'आज पानी दें',
        `Soil feels dry and you ${lastWatered === 'few_days' ? 'have not watered for several days' : 'may need water'}. Water slowly at the base in early morning or evening.`,
        'मिट्टी सूखी है। सुबह या शाम को धीरे-धीरे जड़ के पास पानी दें।',
        'Farmer reported dry soil',
      ),
    );
  } else if (soilFeel === 'wet') {
    recommendations.push(
      item(
        'water',
        'warning',
        'Stop watering for now',
        'अभी पानी देना बंद करें',
        'Soil is too wet. Let it dry for 2–3 days. Improve drainage if water stays on the surface.',
        'मिट्टी बहुत गीली है। 2–3 दिन पानी न दें। अगर पानी ऊपर रुकता है तो निकासी सुधारें।',
        'Farmer reported wet soil',
      ),
    );
  } else {
    recommendations.push(
      item(
        'water',
        'good',
        'Watering looks okay',
        'पानी की स्थिति ठीक है',
        'Soil moisture seems fine. Water only when top 2 cm feels dry to touch.',
        'मिट्टी ठीक लग रही है। जब ऊपर 2 cm सूखा लगे तभी पानी दें।',
        'Normal soil feel reported',
      ),
    );
  }

  // Symptom-based advice
  if (symptoms.includes('wilting') && soilFeel !== 'wet') {
    recommendations.push(
      item(
        'water',
        'warning',
        'Plant looks thirsty',
        'पौधे को प्यास लग रही है',
        'Wilting often means the plant needs water OR roots are damaged. Water gently and check again tomorrow.',
        'मुरझाना अक्सर पानी की कमी या जड़ की समस्या होता है। धीरे पानी दें और कल फिर देखें।',
        'Wilting symptom selected',
      ),
    );
  }

  if (symptoms.includes('holes')) {
    recommendations.push(
      item(
        'disease',
        'warning',
        'Insects may be eating leaves',
        'कीड़े पत्तियाँ खा रहे होंगे',
        'Look under leaves for caterpillars or beetles. Hand-pick visible insects. Ask Krishi Kendra for safe bio-pesticide options.',
        'पत्तियों के नीचे कीड़े देखें। हाथ से उतारें। कृषि केंद्र से safe जैविक दवा पूछें।',
        'Holes in leaves reported',
      ),
    );
  }

  if (symptoms.includes('white_powder')) {
    recommendations.push(
      item(
        'disease',
        'warning',
        'Possible fungus on leaves',
        'पत्तियों पर फफूंद हो सकती है',
        'Do not splash water on leaves. Remove worst affected leaves. Improve air flow between plants.',
        'पत्तियों पर पानी न छिड़कें। खराब पत्तियाँ हटाएँ। पौधों के बीच हवा आने दें।',
        'White powder symptom',
      ),
    );
  }

  // Nutrient from AI
  if (nutrientIssue && nutrientIssue !== 'None detected') {
    const isMulti = nutrientIssue === 'Multiple deficiencies';
    recommendations.push(
      item(
        'fertilizer',
        isMulti ? 'warning' : 'warning',
        isMulti ? 'Plant needs balanced food' : `Possible ${nutrientIssue.replace(' deficiency', '')} shortage`,
        isMulti ? 'पौधे को संतुलित खाद चाहिए' : 'पोषक तत्व की कमी हो सकती है',
        `AI detected: ${nutrientIssue}. Use organic manure first — cow dung compost, neem cake, or wood ash as appropriate.`,
        'AI ने पोषक तत्व की कमी दिखाई। पहले organic खाद use करें — गोबर खाद, neem cake, या राख।',
        `AI nutrient: ${nutrientIssue}`,
      ),
    );
  } else if (symptoms.includes('yellow_leaves')) {
    recommendations.push(
      item(
        'fertilizer',
        'warning',
        'Yellow leaves — try organic manure',
        'पीली पत्तियाँ — organic खाद डालें',
        'Add well-decomposed cow dung or compost around the plant. Avoid too much chemical fertilizer at once.',
        'सड़ी गोबर खाद या compost डालें। एक साथ ज्यादा chemical खाद न डालें।',
        'Yellow leaves symptom',
      ),
    );
  } else {
    recommendations.push(
      item(
        'fertilizer',
        'good',
        'Continue regular feeding',
        'regular खाद जारी रखें',
        'No strong nutrient warning from photo. Maintain your usual compost or manure schedule.',
        'फोटो से कोई बड़ी कमी नहीं। अपनी regular खाद-गोबर जारी रखें।',
        'No nutrient issue from AI',
      ),
    );
  }

  // Disease + weather
  const diseaseNames = {
    'Early Blight': { en: 'Early Blight (Alternaria)', hi: 'अगेती झुलसा (Early Blight)' },
    'Late Blight': { en: 'Late Blight (Phytophthora)', hi: 'पछेती झुलसा (Late Blight)' },
    'Leaf Mold': { en: 'Leaf Mold', hi: 'पत्ती फफूंद (Leaf Mold)' },
    'Septoria Leaf Spot': { en: 'Septoria Leaf Spot', hi: 'सेप्टोरिया पत्ती धब्बा' },
    'Bacterial Spot': { en: 'Bacterial Leaf Spot', hi: 'जीवाणु पत्ती धब्बा' },
  };

  if (prediction !== 'Healthy' && prediction !== 'Uncertain') {
    const names = diseaseNames[prediction] || { en: prediction, hi: prediction };
    recommendations.push(
      item(
        'disease',
        prediction === 'Late Blight' ? 'danger' : 'warning',
        `Detected: ${names.en}`,
        `पहचान: ${names.hi}`,
        `Photo analysis detected ${names.en}. Follow the action steps above. Consult Krishi Kendra before spraying any chemical.`,
        `फोटो से ${names.hi} पहचाना गया। ऊपर दिए steps follow करें। chemical spray से पहले KVK से सलाह लें।`,
        `AI disease: ${prediction}`,
      ),
    );
  }

  if (prediction !== 'Healthy' && (rainToday > 0 || humidity > 80)) {
    recommendations.push(
      item(
        'disease',
        'danger',
        'Disease spreads fast in wet weather',
        'गीले मौसम में रोग तेज़ फैलता है',
        'Keep leaves dry. Do not work in the field when plants are wet. Check neighbouring plants daily.',
        'पत्तियाँ सूखी रखें। गीले पौधों में काम न करें। पड़ोस के पौधे रोज़ देखें।',
        'Wet/humid conditions',
      ),
    );
  }

  if (Number.isFinite(temperature) && temperature >= 35) {
    recommendations.push(
      item(
        'weather',
        'warning',
        'Very hot — protect plants',
        'बहुत गर्मी — पौधों की रक्षा करें',
        'Water early morning only. Use dry straw mulch to keep roots cool. Shade young plants if possible.',
        'सुबह ही पानी दें। जड़ों पर सूखी पुआल डालें। छोटे पौधों को shade दें।',
        `Temperature ${temperature}°C`,
      ),
    );
  }

  if (problemText.trim()) {
    const symptomLabels = symptoms.map((key) => SYMPTOM_HINTS[key]?.en || key).join(', ');
    recommendations.push(
      item(
        'general',
        'good',
        'Your description noted',
        'आपकी समस्या दर्ज है',
        `You said: "${problemText.trim().slice(0, 120)}". ${symptomLabels ? `Symptoms: ${symptomLabels}.` : ''} Share this report with your Krishi Kendra officer.`,
        `आपने बताया: "${problemText.trim().slice(0, 120)}". यह रिपोर्ट कृषि केंद्र में दिखाएँ।`,
        'Farmer free text',
      ),
    );
  }

  return recommendations;
}
