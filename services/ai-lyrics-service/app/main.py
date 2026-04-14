from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from openai import AsyncOpenAI
import redis.asyncio as aioredis
import hashlib, json, os

app = FastAPI(title="MelodAI Lyrics Service")

try:
    from prometheus_fastapi_instrumentator import Instrumentator
    Instrumentator().instrument(app).expose(app)
except ImportError:
    pass

client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY", "sk-placeholder"))

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
cache = None

@app.on_event("startup")
async def startup():
    global cache
    try:
        cache = aioredis.from_url(REDIS_URL)
        await cache.ping()
        print("Redis connected")
    except Exception as e:
        print(f"Redis not available: {e} — running without cache")
        cache = None

MOODS = ["happy","sad","hype","romantic","melancholic","angry","peaceful","nostalgic"]
SITUATIONS = ["birthday","breakup","protest","lullaby","anthem","party","wedding","road trip"]

class LyricsRequest(BaseModel):
    mood: str
    situation: str = "general"
    extra_context: str = ""

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/ready")
async def ready():
    return {"status": "ready"}

@app.get("/moods")
async def list_moods():
    return {"moods": MOODS, "situations": SITUATIONS}

@app.post("/generate")
async def generate_lyrics(req: LyricsRequest):
    if req.mood not in MOODS:
        raise HTTPException(400, f"mood must be one of: {MOODS}")

    cache_key = hashlib.md5(
        f"{req.mood}{req.situation}{req.extra_context}".encode()
    ).hexdigest()

    if cache:
        try:
            cached = await cache.get(cache_key)
            if cached:
                result = json.loads(cached)
                result["cached"] = True
                return result
        except Exception:
            pass

    prompt = f"""You are a professional lyricist. Write original song lyrics.
Mood: {req.mood}
Situation: {req.situation}
Context: {req.extra_context or 'none'}

Format: Verse 1, Chorus, Verse 2, Bridge, Final Chorus.
Return ONLY the lyrics."""

    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=600,
        temperature=0.85
    )

    lyrics = response.choices[0].message.content
    result = {
        "lyrics": lyrics,
        "mood": req.mood,
        "situation": req.situation,
        "cached": False
    }

    if cache:
        try:
            await cache.setex(cache_key, 3600, json.dumps(result))
        except Exception:
            pass

    return result
