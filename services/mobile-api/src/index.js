const express = require('express');
const cors    = require('cors');
const axios   = require('axios');
const client  = require('prom-client');
require('dotenv').config();

const app = express();
app.use(cors(), express.json());

const registry = new client.Registry();
client.collectDefaultMetrics({ register: registry });
const httpRequests = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status'],
  registers: [registry]
});

app.use((req, res, next) => {
  res.on('finish', () => httpRequests.inc({
    method: req.method,
    route: req.path,
    status: res.statusCode
  }));
  next();
});

app.get('/health',  (_, res) => res.json({ status: 'ok' }));
app.get('/ready',   (_, res) => res.json({ status: 'ready' }));
app.get('/metrics', async (_, res) => {
  res.set('Content-Type', registry.contentType);
  res.end(await registry.metrics());
});

app.post('/api/lyrics', async (req, res) => {
  try {
    const { mood, situation, extra_context } = req.body;
    const { data } = await axios.post(
      `${process.env.LYRICS_SERVICE_URL || 'http://localhost:8000'}/generate`,
      { mood, situation, extra_context }
    );
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/audio/sequence', async (req, res) => {
  try {
    const { data } = await axios.post(
      `${process.env.AUDIO_SERVICE_URL || 'http://localhost:4000'}/sequence`,
      req.body
    );
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(3001, () => console.log('mobile-api running on :3001'));
