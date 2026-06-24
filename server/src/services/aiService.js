import { config } from '../config.js';

export async function predictDisease(file) {
  const form = new FormData();
  form.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname);

  const response = await fetch(`${config.aiServiceUrl}/predict`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`AI service returned ${response.status}: ${details}`);
  }

  return response.json();
}
