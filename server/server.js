// Temporary test server. We will replace this with the full, modular
// ReStartHer server in the next phase.
const express = require('express');

const app = express();
const PORT = 5000;

// A simple health-check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ReStartHer server is running' });
});

app.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});