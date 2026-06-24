export async function getWeather(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) throw new Error('Invalid latitude');
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) throw new Error('Invalid longitude');

  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', lat);
  url.searchParams.set('longitude', lon);
  url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,precipitation,weather_code');
  url.searchParams.set('daily', 'precipitation_sum,precipitation_probability_max');
  url.searchParams.set('forecast_days', '2');
  url.searchParams.set('timezone', 'auto');

  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Weather provider is temporarily unavailable');
  const data = await response.json();

  return {
    latitude: data.latitude,
    longitude: data.longitude,
    timezone: data.timezone,
    temperature: data.current?.temperature_2m ?? null,
    humidity: data.current?.relative_humidity_2m ?? null,
    precipitation: data.current?.precipitation ?? 0,
    weatherCode: data.current?.weather_code ?? null,
    rainToday: data.daily?.precipitation_sum?.[0] ?? 0,
    rainProbability: data.daily?.precipitation_probability_max?.[0] ?? 0,
    fetchedAt: new Date().toISOString(),
  };
}
