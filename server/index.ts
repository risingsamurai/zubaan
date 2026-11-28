import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { initDb } from './db.js';
import { seedData } from './seed.js';
import { apiRouter } from './routes/api.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Initialize SQLite database and tables
initDb();

// Seed initial demo data
if (process.env.DEMO_MODE !== 'false') {
  seedData();
}

// API Routes
app.use('/api', apiRouter);

// Guest page route (/c/:token) serves guest app
const clientDist = path.resolve(__dirname, '../client/dist');
app.use(express.static(clientDist));

app.get('/c/:token', (req, res) => {
  const indexPath = path.join(clientDist, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head><title>Zubaan - Guest</title><meta name="viewport" content="width=device-width, initial-scale=1"></head>
        <body style="font-family: sans-serif; background: #1a1a2e; color: #e8e8e8; padding: 20px;">
          <h2>Zubaan Customer Link</h2>
          <p>Please wait while the page loads...</p>
          <script>window.GUEST_TOKEN = "${req.params.token}";</script>
        </body>
        </html>
      `);
    }
  });
});

// Fallback to client SPA
app.get('*', (req, res) => {
  const indexPath = path.join(clientDist, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.json({ message: 'Zubaan API Server running. Build client to see UI.' });
    }
  });
});

app.listen(PORT, () => {
  console.log(`Zubaan server running on http://localhost:${PORT}`);
});
