# KrishiMitra AI — कृषिमित्र

**Farmer-friendly AI crop helper for hackathons.** Upload a plant photo or short video, answer simple questions (no soil science needed), and get clear advice in **Hindi and English**.

## What it does

```
Farmer → Photo/Video → React App → Node API → Python AI
                              ↓
                    Disease + Nutrient detection
                              ↓
              Weather + Simple answers → Recommendations
                              ↓
                    Clear steps in Hindi/English
```

### Features

- 📷 **Photo or video upload** — video is auto-converted to a frame for analysis
- 🌱 **Disease screening** — Early/Late Blight, Leaf Mold, Healthy (CNN when trained, smart demo otherwise)
- 🍃 **Nutrient hints** — yellow leaves, brown edges, etc. explained in simple words
- 💧 **Water & field tips** — based on "soil feels dry/wet" not technical sensors
- 🌦 **Local weather** — optional GPS weather from Open-Meteo
- 🇮🇳 **Hindi + English** — toggle with EN/हि button
- 📋 **Scan history** — saved in MongoDB or in-memory without DB

## Quick start (Windows)

```powershell
cd C:\Users\sudal\Projects\krishimitra-ai
npm install
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r ai-service\requirements.txt
Copy-Item server\.env.example server\.env
npm run dev:win
```

Open **http://localhost:5173**

## Quick start (Mac/Linux)

```bash
cd ~/Projects/krishimitra-ai
npm install
python3 -m venv .venv
./.venv/bin/pip install -r ai-service/requirements.txt
cp server/.env.example server/.env
npm run dev
```

## How farmers use it

1. Take a clear photo of the affected plant leaf
2. Select crop (Tomato, Chilli, Rice, etc.)
3. Tap how soil **feels** (dry / normal / wet) — no pH or potassium numbers
4. Tap visible problems (yellow leaves, spots, wilting…)
5. Optionally describe the problem in own words
6. Tap **Get solution / समाधान पाएँ**

## Train real CNN (optional, for demo credibility)

```powershell
.\.venv\Scripts\python.exe -m pip install -r ai-service\requirements-model.txt
.\.venv\Scripts\python.exe ai-service\train.py --dataset C:\path\to\tomato-dataset --epochs 12
```

Dataset folders: `Early Blight/`, `Healthy/`, `Late Blight/`, `Leaf Mold/`

## Docker

```powershell
Copy-Item .env.example .env
docker compose up --build
```

Open **http://localhost:8080**

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server status |
| GET | `/api/weather?lat=&lon=` | Weather |
| POST | `/api/diagnoses` | Photo + farmer answers → full report |
| GET | `/api/diagnoses?farmerName=` | History |

## Disclaimer

Screening and educational guidance only. Always confirm pesticide and fertilizer decisions with your local **Krishi Vigyan Kendra** or agriculture officer.
