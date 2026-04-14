const express = require('express');
const app = express();
app.use(express.json());

const SCALES = {
  major:       [0,2,4,5,7,9,11],
  minor:       [0,2,3,5,7,8,10],
  pentatonic:  [0,2,4,7,9],
  blues:       [0,3,5,6,7,10]
};

const MOOD_PRESETS = {
  happy:       { scale:'major',      bpm:120 },
  sad:         { scale:'minor',      bpm:72  },
  hype:        { scale:'pentatonic', bpm:140 },
  peaceful:    { scale:'major',      bpm:80  },
  melancholic: { scale:'blues',      bpm:65  },
  romantic:    { scale:'major',      bpm:90  },
  angry:       { scale:'minor',      bpm:150 },
  nostalgic:   { scale:'pentatonic', bpm:85  }
};

function buildSequence(bpm, scale, bars = 4) {
  const notes = [];
  const stepDur = parseFloat((60 / bpm / 2).toFixed(3));
  for (let bar = 0; bar < bars; bar++) {
    for (let step = 0; step < 8; step++) {
      if (Math.random() > 0.35) {
        const degree = scale[Math.floor(Math.random() * scale.length)];
        notes.push({
          time:     parseFloat(((bar * 8 + step) * stepDur).toFixed(3)),
          midi:     60 + degree,
          duration: parseFloat((stepDur * 0.8).toFixed(3))
        });
      }
    }
  }
  return notes;
}

app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.post('/sequence', (req, res) => {
  const { mood = 'happy', bars = 4 } = req.body;
  const preset   = MOOD_PRESETS[mood] || MOOD_PRESETS.happy;
  const scale    = SCALES[preset.scale];
  const sequence = buildSequence(preset.bpm, scale, bars);
  res.json({ sequence, bpm: preset.bpm, scale: preset.scale, mood, bars });
});

app.listen(4000, () => console.log('audio-engine on :4000'));
