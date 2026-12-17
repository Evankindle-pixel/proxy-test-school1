
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');

// Allow your S3 website to communicate with Render
app.use((req, res, next) => {
  const allowedOrigin =
    'http://northstar-school-portal.s3-website.us-east-2.amazonaws.com';

  const origin = req.headers.origin;

  if (origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Northstar backend is running.');
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'northstar-backend'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Northstar backend listening on port ${PORT}`);
});
