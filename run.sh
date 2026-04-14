curl http://localhost:3001/health
curl http://localhost:8000/moods
curl http://localhost:4000/health

# Full lyrics test (needs valid OPENAI_API_KEY in env)
curl -X POST http://localhost:8000/generate \
  -H "Content-Type: application/json" \
  -d '{"mood":"happy","situation":"birthday"}'
