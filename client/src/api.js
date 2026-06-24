const baseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options) {
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, options);
  } catch {
    throw new Error('Cannot reach the server. Start the app with npm run dev:win');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status})`);
  return payload;
}

export const api = {
  weather: (lat, lon) => request(`/api/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`),
  history: (farmerName) => request(`/api/diagnoses?farmerName=${encodeURIComponent(farmerName || '')}`),
  diagnose: ({ image, farmerName, farmerAnswers, weather }) => {
    const form = new FormData();
    form.append('image', image);
    form.append('farmerName', farmerName);
    form.append('farmerAnswers', JSON.stringify(farmerAnswers));
    form.append('weather', JSON.stringify(weather));
    return request('/api/diagnoses', { method: 'POST', body: form });
  },
};
