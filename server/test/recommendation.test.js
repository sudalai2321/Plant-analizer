import assert from 'node:assert/strict';
import test from 'node:test';
import { createRecommendations } from '../src/recommendation/engine.js';

test('recommends water when farmer reports dry soil', () => {
  const result = createRecommendations({
    farmerAnswers: { soilFeel: 'dry', lastWatered: 'few_days' },
    weather: { rainToday: 0, rainProbability: 10 },
  });
  assert.equal(result[0].title, 'Give water today');
});

test('pauses watering when rain is likely', () => {
  const result = createRecommendations({
    farmerAnswers: { soilFeel: 'dry' },
    weather: { rainProbability: 80 },
  });
  assert.equal(result[0].title, 'No watering needed today');
});

test('stops water when soil feels wet', () => {
  const result = createRecommendations({
    farmerAnswers: { soilFeel: 'wet' },
    weather: {},
  });
  assert(result.some((entry) => entry.title === 'Stop watering for now'));
});

test('flags nutrient issue from AI', () => {
  const result = createRecommendations({
    farmerAnswers: { soilFeel: 'normal' },
    weather: {},
    nutrientIssue: 'Nitrogen deficiency',
  });
  assert(result.some((entry) => entry.category === 'fertilizer' && entry.message.includes('Nitrogen')));
});

test('includes disease warning when prediction is not healthy', () => {
  const result = createRecommendations({
    farmerAnswers: { symptoms: ['brown_spots'] },
    weather: { humidity: 85, rainToday: 1 },
    prediction: 'Early Blight',
  });
  assert(result.some((entry) => entry.title.includes('Early Blight') || entry.title.includes('Detected')));
});
