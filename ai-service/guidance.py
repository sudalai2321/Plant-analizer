"""Simple, farmer-friendly guidance in English and Hindi."""

DISEASE_GUIDANCE = {
    "Healthy": {
        "summary": "Your plant looks healthy. Leaves are mostly green with no significant disease spots.",
        "summary_hi": "पौधा स्वस्थ दिख रहा है। पत्तियाँ हरी हैं और कोई बड़े रोग के धब्बे नहीं दिखे।",
        "actions": [
            "Keep watering at the base of the plant, not on the leaves.",
            "Check plants every 2–3 days for new spots or yellow leaves.",
            "Remove dry leaves and weeds around the plant.",
        ],
        "actions_hi": [
            "पौधे की जड़ के पास पानी दें, पत्तियों पर नहीं।",
            "हर 2–3 दिन में नए धब्बे या पीली पत्तियाँ देखें।",
            "सूखी पत्तियाँ और खरपतवार हटा दें।",
        ],
        "prevention": [
            "Give plants enough space for air to flow.",
            "Use clean tools when cutting leaves.",
        ],
        "prevention_hi": [
            "पौधों के बीच हवा आने दें।",
            "काटने वाले औजार साफ रखें।",
        ],
    },
    "Early Blight": {
        "summary": "Brown spots with rings on leaves — likely Early Blight (अगेती झुलसा / Alternaria). Common in warm, humid weather.",
        "summary_hi": "पत्तियों पर भूरे छल्लेदार धब्बे — संभवतः अगेती झुलसा (Early Blight)। गर्म और नम मौसम में फैलता है।",
        "actions": [
            "Remove and burn or bury badly spotted leaves — do not compost them.",
            "Stop splashing water on leaves; water only at the soil in the morning.",
            "Apply neem oil spray (5ml/litre) after consulting Krishi Kendra.",
            "Use Mancozeb or Copper oxychloride only as advised by agriculture officer.",
        ],
        "actions_hi": [
            "बुरी तरह धब्बेदार पत्तियाँ तोड़कर जला दें — खाद में न डालें।",
            "पत्तियों पर पानी न छिड़कें; सुबह जड़ के पास पानी दें।",
            "कृषि केंद्र की सलाह से neem oil spray (5ml/लीटर) करें।",
            "Mancozeb या Copper oxychloride सिर्फ कृषि अधिकारी की सलाह से।",
        ],
        "prevention": [
            "Use disease-free seeds and rotate crops every season.",
            "Mulch around plants to stop soil splash onto leaves.",
            "Keep field clean of old tomato plant waste.",
        ],
        "prevention_hi": [
            "स्वस्थ बीज use करें और हर season फसल बदलें।",
            "पौधों के आसपास mulch डालें ताकि मिट्टी पत्तियों पर न उछले।",
            "खेत में पुरानी टमाटर की रद्दी साफ रखें।",
        ],
    },
    "Late Blight": {
        "summary": "Dark, water-soaked patches — possible Late Blight (पछेती झुलसा / Phytophthora). Spreads very fast in rain.",
        "summary_hi": "काले, पानी जैसे धब्बे — संभवतः पछेती झुलसा (Late Blight)। बारिश में बहुत तेज़ फैलता है।",
        "actions": [
            "Separate sick plants from healthy ones immediately.",
            "Remove all infected leaves and stems — destroy, do not compost.",
            "Stop irrigation if soil is already wet.",
            "Contact agriculture officer TODAY — this disease can destroy crop in days.",
        ],
        "actions_hi": [
            "बीमार पौधों को तुरंत स्वस्थ पौधों से अलग करें।",
            "संक्रमित पत्तियाँ और तने हटाकर नष्ट करें — खाद में न डालें।",
            "मिट्टी गीली है तो पानी देना बंद करें।",
            "आज ही कृषि अधिकारी से संपर्क करें — यह रोग कुछ दिनों में पूरा crop खत्म कर सकता है।",
        ],
        "prevention": [
            "Do not water in the evening — wet leaves all night spread disease.",
            "Use late-blight resistant tomato varieties if available.",
            "Spray preventive fungicide before monsoon as per local advisory.",
        ],
        "prevention_hi": [
            "शाम को पानी न दें — रात भर गीली पत्तियों से रोग फैलता है।",
            "रोग-प्रतिरोधी टमाटर की किस्म लगाएँ।",
            "मानसून से पहले स्थानीय सलाह से preventive fungicide spray करें।",
        ],
    },
    "Leaf Mold": {
        "summary": "Yellow patches with mold underneath — Leaf Mold (पत्ती फफूंद / Passalora). Common in humid, shaded greenhouses.",
        "summary_hi": "पीले धब्बे और नीचे फफूंद — पत्ती फफूंद (Leaf Mold)। नम और छायादार जगह में common है।",
        "actions": [
            "Remove affected leaves and improve air flow between plants.",
            "Water early morning so leaves dry by afternoon.",
            "Reduce humidity — open greenhouse vents or increase spacing.",
            "Spray sulphur-based fungicide only after expert advice.",
        ],
        "actions_hi": [
            "खराब पत्तियाँ हटाएँ और पौधों के बीच हवा आने दें।",
            "सुबह पानी दें ताकि दोपहर तक पत्तियाँ सूख जाएँ।",
            "नमी कम करें — greenhouse खोलें या पौधे दूर लगाएँ।",
            "sulphur fungicide सिर्फ विशेषज्ञ की सलाह से छिड़कें।",
        ],
        "prevention": [
            "Do not overcrowd plants.",
            "Avoid overhead sprinklers.",
            "Ensure good ventilation in polyhouse.",
        ],
        "prevention_hi": [
            "पौधे बहुत साथ-साथ न लगाएँ।",
            "पत्तियों पर सीधे पानी न छिड़कें।",
            "पॉलीहाउस में हवा का प्रबंध करें।",
        ],
    },
    "Septoria Leaf Spot": {
        "summary": "Many small brown spots with yellow rings — Septoria Leaf Spot (सेप्टोरिया पत्ती धब्बा). Very common tomato disease.",
        "summary_hi": "बहुत सारे छोटे भूरे धब्बे पीले घेरे के साथ — Septoria Leaf Spot (सेप्टोरिया)। टमाटर में बहुत common रोग।",
        "actions": [
            "Remove all leaves with spots — start from bottom of plant going up.",
            "Never touch healthy leaves after touching diseased ones — wash hands.",
            "Water at soil level only; keep leaves dry.",
            "Spray Mancozeb 2g/litre or Chlorothalonil as per Krishi Kendra schedule.",
            "Remove plant debris from field after harvest.",
        ],
        "actions_hi": [
            "धब्बेदार सभी पत्तियाँ हटाएँ — नीचे से ऊपर की तरफ।",
            "बीमार पत्ती छूने के बाद स्वस्थ पत्ती न छुएँ — हाथ धोएँ।",
            "सिर्फ जड़ के पास पानी दें; पत्तियाँ सूखी रखें।",
            "Mancozeb 2g/लीटर या Chlorothalonil — कृषि केंद्र के schedule पर spray करें।",
            "कटाई के बाद खेत की रद्दी साफ करें।",
        ],
        "prevention": [
            "Use certified disease-free seeds.",
            "Rotate crops — do not plant tomato in same soil next season.",
            "Stake plants to keep leaves off the ground.",
            "Apply mulch to prevent soil splash onto lower leaves.",
        ],
        "prevention_hi": [
            "प्रमाणित स्वस्थ बीज use करें।",
            "फसल चक्र अपनाएँ — अगले season उसी जगह टमाटर न लगाएँ।",
            "पौधों को stake/support से ऊपर रखें।",
            "mulch डालें ताकि मिट्टी नीचे की पत्तियों पर न उछले।",
        ],
    },
    "Bacterial Spot": {
        "summary": "Small dark spots, sometimes with yellow edge — Bacterial Leaf Spot (जीवाणु पत्ती धब्बा). Spread by rain splash and tools.",
        "summary_hi": "छोटे काले धब्बे, कभी-कभी पीले किनारे — Bacterial Spot (जीवाणु रोग)। बारिश और औजार से फैलता है।",
        "actions": [
            "Remove and destroy infected leaves immediately.",
            "Do not work in field when plants are wet.",
            "Disinfect tools with bleach solution (1%) before use.",
            "Use copper-based bactericide only as per agriculture officer advice.",
            "Avoid overhead irrigation completely.",
        ],
        "actions_hi": [
            "संक्रमित पत्तियाँ तुरंत हटाकर नष्ट करें।",
            "गीले पौधों में काम न करें।",
            "औजार bleach solution (1%) से साफ करें।",
            "copper bactericide सिर्फ कृषि अधिकारी की सलाह से।",
            "पत्तियों पर पानी छिड़कना पूरी तरह बंद करें।",
        ],
        "prevention": [
            "Use copper-treated or hot-water treated seeds.",
            "Do not use overhead sprinklers.",
            "Keep field weed-free and improve drainage.",
        ],
        "prevention_hi": [
            "copper-treated या गर्म पानी से treat किए बीज use करें।",
            "overhead sprinkler न use करें।",
            "खेत खरपतवार मुक्त रखें और निकासी सुधारें।",
        ],
    },
    "Uncertain": {
        "summary": "Photo was not clear enough for a confident result. Please retake a close photo of one affected leaf in daylight.",
        "summary_hi": "फोटो साफ नहीं थी। दिन की रोशनी में एक पत्ती की close photo फिर से लें।",
        "actions": [
            "Hold phone 15–20 cm from one leaf.",
            "Use plain background (not blue cloth if possible).",
            "Make sure leaf fills most of the photo.",
            "Tap the symptoms you see below and try again.",
        ],
        "actions_hi": [
            "फोन को एक पत्ती से 15–20 cm दूर रखें।",
            "सादा background use करें।",
            "पत्ती photo का ज्यादातर हिस्सा भरे।",
            "नीचे symptoms चुनकर फिर से try करें।",
        ],
        "prevention": [],
        "prevention_hi": [],
    },
}

NUTRIENT_GUIDANCE = {
    "None detected": {
        "title": "No clear nutrient problem",
        "title_hi": "कोई स्पष्ट पोषक तत्व की कमी नहीं",
        "message": "Leaf colour looks normal for disease screening. Continue regular organic feeding.",
        "message_hi": "पत्ती का रंग सामान्य दिख रहा है। regular organic खाद जारी रखें।",
        "fix": [],
        "fix_hi": [],
    },
    "Nitrogen deficiency": {
        "title": "Yellowing may indicate Nitrogen shortage",
        "title_hi": "पीलापन — नाइट्रोजन (N) की कमी हो सकती है",
        "message": "Uniform yellowing of older leaves while veins stay green is a classic nitrogen deficiency sign.",
        "message_hi": "पुरानी पत्तियों का पीला होना — नाइट्रोजन की कमी का संकेत।",
        "fix": [
            "Apply well-decomposed cow dung manure around the plant.",
            "Use vermicompost — one handful per plant every 2 weeks.",
            "Ask Krishi Kendra for correct urea dose if needed.",
        ],
        "fix_hi": [
            "सड़ी गोबर खाद पौधे के आसपास डालें।",
            "vermicompost — हर 2 हफ्ते एक मुट्ठी प्रति पौधा।",
            "यूरिया की सही dose कृषि केंद्र से पूछें।",
        ],
    },
    "Phosphorus deficiency": {
        "title": "Possible Phosphorus (P) shortage",
        "title_hi": "फास्फोरस (P) की कमी हो सकती है",
        "message": "Purple or dark green tint on leaves can indicate low phosphorus.",
        "message_hi": "पत्तियों पर बैंगनी या गहरा रंग — फास्फोरस की कमी।",
        "fix": [
            "Add bone meal or rock phosphate near roots if available.",
            "Use banana peel compost.",
        ],
        "fix_hi": [
            "bone meal या rock phosphate जड़ के पास डालें।",
            "केले के छिलके की compost use करें।",
        ],
    },
    "Potassium deficiency": {
        "title": "Possible Potassium (K) shortage",
        "title_hi": "पोटैश (K) की कमी हो सकती है",
        "message": "Brown scorched leaf edges often mean potassium deficiency.",
        "message_hi": "पत्तियों के किनारे भूरे/जले — पोटैश की कमी।",
        "fix": [
            "Sprinkle wood ash lightly — one small cup per 10 plants.",
            "Use banana peel compost or potash-rich manure.",
        ],
        "fix_hi": [
            "थोड़ी राख छिड़कें — 10 पौधों पर एक छोटा कप।",
            "केले के छिलके की compost use करें।",
        ],
    },
    "Multiple deficiencies": {
        "title": "Plant may need balanced nutrition",
        "title_hi": "पौधे को संतुलित पोषण चाहिए",
        "message": "Multiple colour problems detected. Visit Krishi Vigyan Kendra for free soil test.",
        "message_hi": "कई समस्याएँ दिखीं। free मिट्टी जांच के लिए KVK जाएँ।",
        "fix": [
            "Apply farmyard manure (FYM) before next watering.",
            "Mix compost + neem cake + small wood ash.",
        ],
        "fix_hi": [
            "गोबर-खाद (FYM) डालें।",
            "compost + neem cake + थोड़ी राख मिलाएँ।",
        ],
    },
}
