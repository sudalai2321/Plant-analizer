import cors from 'cors';
import express from 'express';
import multer from 'multer';
import { config } from './config.js';
import { createRecommendations } from './recommendation/engine.js';
import { createDiagnosis, listDiagnoses } from './repository/diagnosisRepository.js';
import { predictDisease } from './services/aiService.js';
import { getWeather } from './services/weatherService.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    callback(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype));
  },
});

export const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: config.clientOrigins, credentials: false }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'krishimitra-api', time: new Date().toISOString() });
});

app.get('/api/weather', async (request, response, next) => {
  try {
    response.json(await getWeather(request.query.lat, request.query.lon));
  } catch (error) {
    next(error);
  }
});

app.post('/api/recommendations', (request, response) => {
  response.json({ recommendations: createRecommendations(request.body) });
});

app.get('/api/diagnoses', async (request, response, next) => {
  try {
    response.json({ diagnoses: await listDiagnoses(String(request.query.farmerName || '').trim()) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/diagnoses', upload.single('image'), async (request, response, next) => {
  try {
    if (!request.file) {
      return response.status(400).json({ error: 'Please upload a plant photo (JPG, PNG, or WebP under 8 MB).' });
    }

    const farmerAnswers = parseJsonField(request.body.farmerAnswers, 'farmerAnswers');
    const weather = parseJsonField(request.body.weather, 'weather');
    const prediction = await predictDisease(request.file);
    const recommendations = createRecommendations({
      farmerAnswers,
      weather,
      prediction: prediction.prediction,
      nutrientIssue: prediction.nutrientIssue,
    });

    const record = await createDiagnosis({
      farmerName: String(request.body.farmerName || 'Guest Farmer').trim().slice(0, 80),
      crop: String(farmerAnswers.crop || 'Tomato').slice(0, 40),
      imageName: request.file.originalname,
      prediction: prediction.prediction,
      confidence: prediction.confidence,
      modelMode: prediction.modelMode,
      nutrientIssue: prediction.nutrientIssue,
      nutrientConfidence: prediction.nutrientConfidence,
      probabilities: prediction.probabilities,
      visualEvidence: prediction.visualEvidence,
      farmerAnswers,
      weather,
      recommendations,
    });

    return response.status(201).json({
      diagnosis: record,
      guidance: prediction.guidance,
      nutrientIssue: prediction.nutrientIssue,
      nutrientConfidence: prediction.nutrientConfidence,
      visualEvidence: prediction.visualEvidence,
    });
  } catch (error) {
    return next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error(error);
  if (error instanceof multer.MulterError) return response.status(400).json({ error: error.message });
  return response.status(error.name === 'SyntaxError' ? 400 : 500).json({ error: error.message || 'Unexpected server error' });
});

function parseJsonField(value, name) {
  if (!value) return {};
  try {
    return JSON.parse(value);
  } catch {
    throw new SyntaxError(`Invalid ${name} data`);
  }
}
