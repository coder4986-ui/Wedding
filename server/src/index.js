import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { apiRouter } = await import('./routes/api.js');
const { ensureSeededInvite } = await import('./store.js');

const uploadsDir = path.resolve(__dirname, '../uploads');
const clientDistDir = path.resolve(__dirname, '../../client/dist');

fs.mkdirSync(uploadsDir, { recursive: true });

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shaddi_wedding';

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir));
app.use('/api', apiRouter);

if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  const status = err?.status || 400;
  res.status(status).json({ error: err?.message || 'Unexpected server error' });
});

async function start() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 4000 });
    console.log('Connected to MongoDB');
    await ensureSeededInvite();
  } catch (err) {
    console.warn(
      `MongoDB unavailable (${err.message}). Running with in-memory fallback store.`
    );
  }

  app.listen(PORT, () => {
    console.log(`Wedding invitation API listening on http://localhost:${PORT}`);
  });
}

start();
