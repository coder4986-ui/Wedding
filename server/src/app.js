import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { apiRouter } = await import('./routes/api.js');
const { ensureSeededInvite } = await import('./store.js');

const isServerless = Boolean(process.env.VERCEL);
const uploadsDir = isServerless
  ? path.join(os.tmpdir(), 'shaddi-uploads')
  : path.resolve(__dirname, '../uploads');
const clientDistDir = path.resolve(__dirname, '../../client/dist');

try {
  fs.mkdirSync(uploadsDir, { recursive: true });
} catch {
  // Ignore on read-only serverless filesystems
}

export const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir));
app.use('/api', apiRouter);

if (!isServerless && fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  const status = err?.status || 400;
  res.status(status).json({ error: err?.message || 'Unexpected server error' });
});

let connectPromise = null;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!connectPromise) {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shaddi_wedding';
    connectPromise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 4500 })
      .then(async () => {
        console.log('Connected to MongoDB');
        await ensureSeededInvite();
      })
      .catch((err) => {
        connectPromise = null;
        console.warn(
          `MongoDB unavailable (${err.message}). Running with in-memory fallback store.`
        );
      });
  }
  await connectPromise;
}
