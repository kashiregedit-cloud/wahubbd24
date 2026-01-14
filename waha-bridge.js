const express = require('express');
const axios = require('axios');
require('dotenv').config();

const PORT = process.env.BRIDGE_PORT || 3001;
const WAHA_URL = process.env.WAHA_BASE_URL || 'http://localhost:3000';
const WAHA_MASTER_KEY = process.env.WAHA_API_KEY;
const PUBLIC_KEYS = (process.env.BRIDGE_PUBLIC_KEYS || '')
  .split(',')
  .map((k) => k.trim())
  .filter((k) => k.length > 0);

if (!WAHA_MASTER_KEY) {
  console.error('WAHA_API_KEY is missing in environment.');
  process.exit(1);
}

if (PUBLIC_KEYS.length === 0) {
  console.error('BRIDGE_PUBLIC_KEYS is empty. Set at least one allowed user key.');
  process.exit(1);
}

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

function authenticateUser(req, res, next) {
  const userApiKey = req.headers['x-api-key'] || req.query['api_key'];

  if (!userApiKey) {
    return res.status(401).json({ error: 'Missing API Key' });
  }

  if (!PUBLIC_KEYS.includes(userApiKey)) {
    console.log(`Unauthorized access attempt with key: ${userApiKey}`);
    return res.status(403).json({ error: 'Invalid API Key' });
  }

  next();
}

app.get('/', (_req, res) => {
  res.status(404).send('Not Found');
});

app.use('/api', authenticateUser, async (req, res) => {
  const targetUrl = `${WAHA_URL}${req.originalUrl}`;

  try {
    const response = await axios({
      method: req.method,
      url: targetUrl,
      headers: {
        ...req.headers,
        'x-api-key': WAHA_MASTER_KEY,
        host: undefined,
      },
      data: req.body,
      validateStatus: () => true,
      responseType: 'arraybuffer',
    });

    Object.entries(response.headers).forEach(([key, value]) => {
      if (value !== undefined) {
        res.setHeader(key, value);
      }
    });

    res.status(response.status).send(response.data);
  } catch (error) {
    console.error('Proxy Error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      return res.status(502).json({ error: 'WAHA Server is offline' });
    }
    res.status(500).json({ error: 'Proxy Error' });
  }
});

app.listen(PORT, () => {
  console.log(
    `Bridge Server running on http://localhost:${PORT}. Allowed keys: ${PUBLIC_KEYS.join(
      ', ',
    )}`,
  );
});

