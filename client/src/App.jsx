import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { crops, pick, soilOptions, symptomOptions, t, waterOptions } from './i18n.js';
import { frameFromVideo, isVideoFile } from './videoUtils.js';

const emptyWeather = { temperature: '', humidity: '', rainToday: 0, rainProbability: 0 };
const defaultAnswers = {
  crop: 'Tomato',
  soilFeel: 'normal',
  lastWatered: 'unknown',
  symptoms: [],
  problemText: '',
};

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('km-lang') || 'hi');
  const [activeView, setActiveView] = useState('scanner');
  const [farmerName, setFarmerName] = useState(() => localStorage.getItem('farmerName') || '');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [mediaType, setMediaType] = useState('photo');
  const [answers, setAnswers] = useState(defaultAnswers);
  const [weather, setWeather] = useState(emptyWeather);
  const [locationLabel, setLocationLabel] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const confidence = useMemo(
    () => (result ? Math.round(Number(result.diagnosis.confidence) * 100) : 0),
    [result],
  );

  function toggleLang() {
    setLang((current) => {
      const next = current === 'hi' ? 'en' : 'hi';
      localStorage.setItem('km-lang', next);
      return next;
    });
  }

  async function handleMedia(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      if (preview) URL.revokeObjectURL(preview);
      let imageFile = file;
      if (isVideoFile(file)) {
        imageFile = await frameFromVideo(file);
        setMediaType('video');
        setPreview(URL.createObjectURL(file));
      } else {
        setMediaType('photo');
        setPreview(URL.createObjectURL(file));
      }
      setImage(imageFile);
      setResult(null);
    } catch (caught) {
      setError(caught.message);
    } finally {
      setLoading(false);
      event.target.value = '';
    }
  }

  function toggleSymptom(id) {
    setAnswers((current) => ({
      ...current,
      symptoms: current.symptoms.includes(id)
        ? current.symptoms.filter((item) => item !== id)
        : [...current.symptoms, id],
    }));
  }

  async function useLocation() {
    setError('');
    setWeatherLoading(true);
    try {
      const position = await new Promise((resolve, reject) => {
        if (!navigator.geolocation) return reject(new Error(lang === 'hi' ? 'Location उपलब्ध नहीं।' : 'Location not available.'));
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 12000, enableHighAccuracy: false });
      });
      const { latitude, longitude } = position.coords;
      const data = await api.weather(latitude, longitude);
      setWeather(data);
      setLocationLabel(`${latitude.toFixed(1)}, ${longitude.toFixed(1)}`);
    } catch {
      setError(lang === 'hi' ? 'Location नहीं मिली। बिना मौसम के भी जांच कर सकते हैं।' : 'Location denied. You can still get advice without weather.');
    } finally {
      setWeatherLoading(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (!image) {
      return setError(lang === 'hi' ? 'पहले पौधे की फोटो या वीडियो चुनें।' : 'Choose a plant photo or video first.');
    }
    setLoading(true);
    setError('');
    try {
      localStorage.setItem('farmerName', farmerName);
      const payload = await api.diagnose({
        image,
        farmerName: farmerName || (lang === 'hi' ? 'किसान' : 'Farmer'),
        farmerAnswers: answers,
        weather,
      });
      setResult(payload);
      setActiveView('result');
    } catch (caught) {
      setError(caught.message);
    } finally {
      setLoading(false);
    }
  }

  async function openHistory() {
    setActiveView('history');
    setLoading(true);
    setError('');
    try {
      const payload = await api.history(farmerName);
      setHistory(payload.diagnoses || []);
    } catch (caught) {
      setError(caught.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="brand" onClick={() => setActiveView('scanner')}>
          <span className="brand-mark">🌾</span>
          <span>
            <strong>{pick(t.appName, lang)}</strong>
            <small>{pick(t.tagline, lang)}</small>
          </span>
        </button>
        <nav>
          <button type="button" className="lang-toggle" onClick={toggleLang}>{lang === 'hi' ? 'EN' : 'हि'}</button>
          <button type="button" className={activeView === 'scanner' ? 'active' : ''} onClick={() => setActiveView('scanner')}>{pick(t.scan, lang)}</button>
          <button type="button" className={activeView === 'history' ? 'active' : ''} onClick={openHistory}>{pick(t.history, lang)}</button>
        </nav>
      </header>

      <main>
        {error && (
          <div className="alert" role="alert">
            <span>!</span>
            {error}
            <button type="button" onClick={() => setError('')}>×</button>
          </div>
        )}

        {activeView === 'scanner' && (
          <>
            <section className="hero">
              <div>
                <p className="eyebrow">AI · {lang === 'hi' ? 'आसान भाषा' : 'Simple language'}</p>
                <h1>{pick(t.heroTitle, lang)}</h1>
                <p>{pick(t.heroSub, lang)}</p>
              </div>
            </section>

            <form onSubmit={submit} className="workflow">
              <section className="card upload-card">
                <CardHeading number="1" title={pick(t.stepPhoto, lang)} subtitle={pick(t.stepPhotoSub, lang)} />
                <label className={`dropzone ${preview ? 'has-image' : ''}`}>
                  {preview ? (
                    mediaType === 'video' ? (
                      <video src={preview} muted playsInline controls className="preview-media" />
                    ) : (
                      <img src={preview} alt="Plant" />
                    )
                  ) : (
                    <>
                      <span className="camera">📷</span>
                      <strong>{pick(t.takePhoto, lang)}</strong>
                      <small>{pick(t.takeVideo, lang)}</small>
                    </>
                  )}
                  <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" capture="environment" onChange={handleMedia} />
                  {preview && <span className="change-photo">{lang === 'hi' ? 'बदलें' : 'Change'}</span>}
                </label>
                <label className="field">
                  <span>{pick(t.farmerName, lang)}</span>
                  <input value={farmerName} maxLength="80" onChange={(e) => setFarmerName(e.target.value)} placeholder={lang === 'hi' ? 'राम सिंह' : 'Your name'} />
                </label>
              </section>

              <section className="card">
                <CardHeading number="2" title={pick(t.stepCrop, lang)} subtitle="" />
                <div className="chip-grid">
                  {crops.map((crop) => (
                    <button
                      key={crop.id}
                      type="button"
                      className={`chip ${answers.crop === crop.id ? 'selected' : ''}`}
                      onClick={() => setAnswers((c) => ({ ...c, crop: crop.id }))}
                    >
                      {pick(crop, lang)}
                    </button>
                  ))}
                </div>
              </section>

              <section className="card">
                <CardHeading number="3" title={pick(t.stepSoil, lang)} subtitle="" />
                <div className="chip-grid">
                  {soilOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${answers.soilFeel === opt.id ? 'selected' : ''}`}
                      onClick={() => setAnswers((c) => ({ ...c, soilFeel: opt.id }))}
                    >
                      {pick(opt, lang)}
                    </button>
                  ))}
                </div>
              </section>

              <section className="card">
                <CardHeading number="4" title={pick(t.stepWater, lang)} subtitle="" />
                <div className="chip-grid compact">
                  {waterOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${answers.lastWatered === opt.id ? 'selected' : ''}`}
                      onClick={() => setAnswers((c) => ({ ...c, lastWatered: opt.id }))}
                    >
                      {pick(opt, lang)}
                    </button>
                  ))}
                </div>
              </section>

              <section className="card full-width">
                <CardHeading number="5" title={pick(t.stepSymptoms, lang)} subtitle={pick(t.stepSymptomsSub, lang)} />
                <div className="chip-grid">
                  {symptomOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip ${answers.symptoms.includes(opt.id) ? 'selected' : ''}`}
                      onClick={() => toggleSymptom(opt.id)}
                    >
                      {pick(opt, lang)}
                    </button>
                  ))}
                </div>
                <label className="field">
                  <span>{pick(t.stepDescribe, lang)}</span>
                  <textarea
                    rows="3"
                    maxLength="300"
                    value={answers.problemText}
                    onChange={(e) => setAnswers((c) => ({ ...c, problemText: e.target.value }))}
                    placeholder={pick(t.describePlaceholder, lang)}
                  />
                </label>
              </section>

              <section className="card weather-card">
                <CardHeading number="6" title={pick(t.weather, lang)} subtitle={locationLabel || (lang === 'hi' ? 'Optional' : 'Optional')} />
                <button type="button" className="location-button" onClick={useLocation} disabled={weatherLoading}>
                  {weatherLoading ? '…' : `📍 ${pick(t.useLocation, lang)}`}
                </button>
                <div className="weather-values">
                  <WeatherValue label={lang === 'hi' ? 'ताप' : 'Temp'} value={weather.temperature} unit="°C" />
                  <WeatherValue label={lang === 'hi' ? 'नमी' : 'Humidity'} value={weather.humidity} unit="%" />
                  <WeatherValue label={lang === 'hi' ? 'बारिश' : 'Rain'} value={weather.rainProbability} unit="%" />
                </div>
              </section>

              <button type="submit" className="scan-button full-width" disabled={loading}>
                {loading ? <><span className="spinner" /> {pick(t.analysing, lang)}</> : <>✓ {pick(t.analyse, lang)}</>}
              </button>
            </form>
          </>
        )}

        {activeView === 'result' && result && (
          <ResultView result={result} preview={preview} mediaType={mediaType} confidence={confidence} lang={lang} onNew={() => { setActiveView('scanner'); setResult(null); }} />
        )}

        {activeView === 'history' && <HistoryView loading={loading} items={history} lang={lang} farmerName={farmerName} />}
      </main>

      <footer>
        <span>{pick(t.appName, lang)} AI</span>
        <span>{pick(t.disclaimer, lang)}</span>
      </footer>
    </div>
  );
}

function CardHeading({ number, title, subtitle }) {
  return (
    <div className="card-heading">
      <span>{number}</span>
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
  );
}

function WeatherValue({ label, value, unit }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value === '' || value == null ? '—' : `${Math.round(value)}${unit}`}</strong>
    </div>
  );
}

function ResultView({ result, preview, mediaType, confidence, lang, onNew }) {
  const { diagnosis, guidance, visualEvidence } = result;
  const isUncertain = diagnosis.prediction === 'Uncertain' || confidence < 55;
  const actions = lang === 'hi' ? guidance?.actionsHi : guidance?.actions;
  const prevention = lang === 'hi' ? guidance?.preventionHi : guidance?.prevention;
  const summary = lang === 'hi' ? guidance?.summaryHi : guidance?.summary;
  const nutrient = guidance?.nutrient;
  const nutrientTitle = lang === 'hi' ? nutrient?.titleHi : nutrient?.title;
  const nutrientMsg = lang === 'hi' ? nutrient?.messageHi : nutrient?.message;
  const nutrientFix = lang === 'hi' ? nutrient?.fixHi : nutrient?.fix;
  const modeLabel = diagnosis.modelMode?.includes('trained') ? 'AI Model' : 'CV Analyzer';

  return (
    <section className="result-page">
      <button type="button" className="back-button" onClick={onNew}>← {pick(t.newScan, lang)}</button>

      <div className="result-hero">
        <div className="result-image">
          {mediaType === 'video' && preview ? (
            <video src={preview} muted playsInline controls className="preview-media" />
          ) : (
            <img src={preview} alt="Plant" />
          )}
          <span>{modeLabel}</span>
        </div>
        <div className="result-summary">
          <p className="eyebrow">{pick(t.result, lang)}</p>
          <h1>
            {isUncertain
              ? (lang === 'hi' ? 'फोटो साफ नहीं — फिर से लें' : 'Retake photo for clearer result')
              : diagnosis.prediction}
          </h1>
          {result.nutrientIssue && result.nutrientIssue !== 'None detected' && (
            <p className="nutrient-badge">🌱 {result.nutrientIssue}</p>
          )}
          <div className="confidence">
            <div><span style={{ width: `${confidence}%` }} /></div>
            <strong>{confidence}% {pick(t.confidence, lang)}</strong>
          </div>
          <p>{summary}</p>
          {visualEvidence?.signals?.length > 0 && (
            <ul className="visual-signals">
              {visualEvidence.signals.map((signal) => (
                <li key={signal}>🔍 {signal}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="result-grid">
        <section className="card">
          <CardHeading number="✓" title={pick(t.whatToDo, lang)} subtitle="" />
          <ul className="action-list">
            {(actions || []).map((action) => (
              <li key={action}><span>✓</span>{action}</li>
            ))}
          </ul>
        </section>

        {nutrient && result.nutrientIssue !== 'None detected' && (
          <section className="card nutrient-card">
            <CardHeading number="🌱" title={pick(t.nutrient, lang)} subtitle={nutrientTitle} />
            <p>{nutrientMsg}</p>
            <ul className="action-list">
              {(nutrientFix || []).map((item) => (
                <li key={item}><span>•</span>{item}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="card">
          <CardHeading number="🛡" title={pick(t.prevention, lang)} subtitle="" />
          <ul className="action-list">
            {(prevention || []).map((item) => (
              <li key={item}><span>→</span>{item}</li>
            ))}
          </ul>
        </section>

        <section className="card recommendations full-width">
          <CardHeading number="📋" title={pick(t.fieldTips, lang)} subtitle={diagnosis.crop} />
          {diagnosis.recommendations.map((entry, index) => (
            <article key={`${entry.title}-${index}`} className={`recommendation ${entry.level}`}>
              <span>{iconFor(entry.category)}</span>
              <div>
                <h3>{lang === 'hi' && entry.titleHi ? entry.titleHi : entry.title}</h3>
                <p>{lang === 'hi' && entry.messageHi ? entry.messageHi : entry.message}</p>
              </div>
            </article>
          ))}
        </section>
      </div>

      <p className="disclaimer">{pick(t.disclaimer, lang)}</p>
    </section>
  );
}

function HistoryView({ loading, items, lang, farmerName }) {
  return (
    <section className="history-page">
      <p className="eyebrow">{pick(t.history, lang)}</p>
      <h1>{farmerName || (lang === 'hi' ? 'किसान' : 'Farmer')}</h1>
      {loading ? (
        <div className="empty-state">…</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <span>🌿</span>
          <h2>{pick(t.noHistory, lang)}</h2>
        </div>
      ) : (
        <div className="history-list">
          {items.map((item) => (
            <article key={item._id}>
              <div className={`status-dot ${item.confidence >= 0.7 ? 'sure' : ''}`} />
              <div>
                <h2>{item.prediction}</h2>
                <p>{item.crop} · {new Date(item.createdAt).toLocaleString()}</p>
                {item.nutrientIssue && item.nutrientIssue !== 'None detected' && (
                  <small>{item.nutrientIssue}</small>
                )}
              </div>
              <strong>{Math.round(item.confidence * 100)}%</strong>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function iconFor(category) {
  return { water: '💧', soil: '🌍', fertilizer: '🌱', disease: '⚠', weather: '☀', general: '📝' }[category] || '•';
}
