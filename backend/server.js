require('dotenv').config();
const express = require('express');
const cors = require('cors');
const https = require('https');
const fs = require('fs');
const path = require('path');

const authRoutes = require('./routes/routes');
const algorithmRoutes = require('./routes/algorithms');

const app = express();


app.use(cors({
  origin: function (origin, callback) {

    const allowed = [
      'http://localhost:5500',
      'http://127.0.0.1:5500',
      'http://localhost:3000',
      'https://localhost:5500',
      'https://127.0.0.1:5500',
      'https://localhost:3000',
    ];
    if (!origin || origin === 'null' || allowed.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/learned', algorithmRoutes);


app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
const USE_HTTPS = process.env.USE_HTTPS === 'true';

if (require.main === module) {
  if (USE_HTTPS) {
    const sslOptions = {
      key:  fs.readFileSync(path.join(__dirname, 'key.pem')),
      cert: fs.readFileSync(path.join(__dirname, 'cert.pem')),
    };
    https.createServer(sslOptions, app)
      .listen(PORT, () => console.log(`Server running on https://localhost:${PORT}`));
  } else {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  }
}

module.exports = app;
