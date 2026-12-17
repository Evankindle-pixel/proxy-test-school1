const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use(express.json());

app.get('/', (_req, res) => {
  res.type('text').send('Northstar backend is running.');
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'northstar-backend' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Northstar backend listening on port ${PORT}`);
});
