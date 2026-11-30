import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { initDb } from './db.js';
import { seedData } from './seed.js';
import { apiRouter } from './routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env or server .env
const rootEnv = path.resolve(__dirname, '../.env');
if (fs.existsSync(rootEnv)) {
  dotenv.config({ path: rootEnv });
} else {
  dotenv.config();
}

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Initialize SQLite database and tables
initDb();

// Seed initial demo data
if (process.env.DEMO_MODE !== 'false') {
  seedData();
}

// API Routes
app.use('/api', apiRouter);

// Serve client build from client/dist (works whether running from server/ or server/dist/)
const clientDist = fs.existsSync(path.resolve(process.cwd(), 'client/dist'))
  ? path.resolve(process.cwd(), 'client/dist')
  : fs.existsSync(path.resolve(__dirname, '../../client/dist'))
  ? path.resolve(__dirname, '../../client/dist')
  : path.resolve(__dirname, '../client/dist');

app.use(express.static(clientDist));

app.get('/c/:token', (req, res) => {
  const indexPath = path.join(clientDist, 'index.html');
  res.sendFile(indexPath);
});

// Fallback to client SPA
app.get('*', (req, res) => {
  const indexPath = path.join(clientDist, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(500).json({ error: 'Client index.html not found at ' + indexPath });
  }
});

const server = app.listen(PORT, () => {
  console.log(`Zubaan server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  console.error(`Failed to start server on port ${PORT}:`, err);
});
