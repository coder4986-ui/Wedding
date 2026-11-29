import express from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';
import {
  createPhoto,
  createRsvp,
  createWish,
  deletePhoto,
  deleteRsvp,
  deleteWish,
  getInvite,
  getPhotoById,
  isMongoConnected,
  listPhotos,
  listRsvps,
  listWishes,
  updateInvite
} from '../store.js';
import { defaultInviteData } from '../seed/defaultInvite.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'shaddi-uploads')
  : path.resolve(__dirname, '../../uploads');

try {
  fs.mkdirSync(uploadsDir, { recursive: true });
} catch {
  // Ignore on read-only serverless filesystems
}

function getCloudinaryConfig() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud_name || !api_key || !api_secret) return null;
  cloudinary.config({ cloud_name, api_key, api_secret });
  return { cloud_name, api_key, api_secret };
}

function getAdminPasscode() {
  return process.env.ADMIN_PASSCODE || '2027';
}

function requireAdmin(req, res, next) {
  const provided = String(req.headers['x-admin-passcode'] || '');
  if (!provided || provided !== getAdminPasscode()) {
    return res.status(401).json({ error: 'Invalid admin passcode.' });
  }
  return next();
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 14 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'));
    }
  }
});

function uploadBufferToCloudinary(buffer, originalName, folder) {
  return new Promise((resolve, reject) => {
    const safeName = path
      .basename(originalName, path.extname(originalName))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: `${Date.now()}-${safeName}`,
        resource_type: 'image'
      },
      (err, result) => {
        if (err) reject(err);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
}

async function savePhotoRecord(file, { folder, uploaderName = 'Wedding Guest', caption = '', isAdminAsset = false }) {
  if (getCloudinaryConfig()) {
    try {
      const result = await uploadBufferToCloudinary(file.buffer, file.originalname, folder);
      return createPhoto({
        filename: result.public_id,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        url: result.secure_url,
        uploaderName,
        caption,
        isAdminAsset
      });
    } catch (cloudErr) {
      console.warn('Cloudinary upload failed, storing persistently in database:', cloudErr.message);
    }
  }

  // Persistent database fallback (survives ephemeral Render restarts)
  const id = isMongoConnected()
    ? new mongoose.Types.ObjectId()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const ext = path.extname(file.originalname) || '.jpg';
  const safeBase = path
    .basename(file.originalname, ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const filename = `${Date.now()}-${safeBase}${ext}`;

  return createPhoto({
    _id: id,
    filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    url: `/api/photos/${id}/file`,
    uploaderName,
    caption,
    isAdminAsset,
    imageData: file.buffer
  });
}

export const apiRouter = express.Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    database: isMongoConnected() ? 'mongodb' : 'memory-fallback',
    storage: getCloudinaryConfig() ? 'cloudinary' : 'database-binary'
  });
});

apiRouter.post('/admin/login', (req, res) => {
  const passcode = String(req.body?.passcode || '');
  if (!passcode || passcode !== getAdminPasscode()) {
    return res.status(401).json({ error: 'Incorrect passcode.' });
  }
  return res.json({ ok: true });
});

apiRouter.get('/invite', async (_req, res, next) => {
  try {
    const invite = await getInvite();
    res.json(invite);
  } catch (err) {
    next(err);
  }
});

apiRouter.put('/invite', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body;
    if (!payload || typeof payload !== 'object') {
      return res.status(400).json({ error: 'Invalid invitation payload.' });
    }
    const updated = await updateInvite(payload);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/admin/reset', requireAdmin, async (_req, res, next) => {
  try {
    const resetDoc = await updateInvite(defaultInviteData);
    res.json(resetDoc);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/admin/asset', requireAdmin, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select an image file.' });
    }
    const saved = await savePhotoRecord(req.file, {
      folder: 'shaddi_wedding/assets',
      uploaderName: 'Admin',
      isAdminAsset: true
    });
    res.status(201).json({ filename: saved.filename, url: saved.url });
  } catch (err) {
    next(err);
  }
});

apiRouter.get('/rsvps', async (_req, res, next) => {
  try {
    const items = await listRsvps();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/rsvps', async (req, res, next) => {
  try {
    const guestName = String(req.body?.guestName || '').trim();
    const phone = String(req.body?.phone || '').trim();
    if (!guestName || !phone) {
      return res.status(400).json({ error: 'Name and phone number are required.' });
    }
    const attending = req.body?.attending === 'declined' ? 'declined' : 'attending';
    const guestCount = Math.min(20, Math.max(1, Number(req.body?.guestCount) || 1));
    const events = Array.isArray(req.body?.events) ? req.body.events.map(String) : [];
    const note = String(req.body?.note || '').trim().slice(0, 400);

    const created = await createRsvp({
      guestName,
      phone,
      attending,
      guestCount,
      events,
      note
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

apiRouter.delete('/rsvps/:id', requireAdmin, async (req, res, next) => {
  try {
    const ok = await deleteRsvp(req.params.id);
    if (!ok) return res.status(404).json({ error: 'RSVP not found.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

apiRouter.get('/wishes', async (_req, res, next) => {
  try {
    const wishes = await listWishes();
    res.json(wishes);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/wishes', async (req, res, next) => {
  try {
    const guestName = String(req.body?.guestName || '').trim();
    const message = String(req.body?.message || '').trim();
    if (!guestName || !message) {
      return res.status(400).json({ error: 'Please enter your name and blessing message.' });
    }
    const created = await createWish({
      guestName: guestName.slice(0, 100),
      message: message.slice(0, 1000),
      sentViaWhatsapp: Boolean(req.body?.sentViaWhatsapp ?? true)
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

apiRouter.delete('/wishes/:id', requireAdmin, async (req, res, next) => {
  try {
    const ok = await deleteWish(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Wish not found.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

apiRouter.get('/photos', async (_req, res, next) => {
  try {
    const photos = await listPhotos();
    res.json(photos);
  } catch (err) {
    next(err);
  }
});

apiRouter.get('/photos/:id/file', async (req, res, next) => {
  try {
    const photo = await getPhotoById(req.params.id, true);
    if (!photo) return res.status(404).json({ error: 'Photo not found.' });

    if (photo.imageData) {
      const buf = Buffer.isBuffer(photo.imageData)
        ? photo.imageData
        : Buffer.from(photo.imageData.buffer || photo.imageData);
      res.setHeader('Content-Type', photo.mimetype || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.send(buf);
    }

    const diskPath = path.join(uploadsDir, photo.filename || '');
    if (photo.filename && fs.existsSync(diskPath)) {
      return res.sendFile(diskPath);
    }

    if (photo.url && photo.url.startsWith('http')) {
      return res.redirect(photo.url);
    }

    return res.status(404).json({ error: 'Photo file not available.' });
  } catch (err) {
    next(err);
  }
});

apiRouter.get('/photos/:id/download', async (req, res, next) => {
  try {
    const photo = await getPhotoById(req.params.id, true);
    if (!photo) return res.status(404).json({ error: 'Photo not found.' });

    const safeName = String(photo.originalName || photo.filename || 'wedding-photo.jpg')
      .replace(/["\\\r\n]/g, '_');

    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.setHeader('Content-Type', photo.mimetype || 'application/octet-stream');

    if (photo.imageData) {
      const buf = Buffer.isBuffer(photo.imageData)
        ? photo.imageData
        : Buffer.from(photo.imageData.buffer || photo.imageData);
      return res.send(buf);
    }

    const diskPath = path.join(uploadsDir, photo.filename || '');
    if (photo.filename && fs.existsSync(diskPath)) {
      return res.sendFile(diskPath);
    }

    if (photo.url && photo.url.startsWith('http')) {
      const upstream = await fetch(photo.url);
      if (!upstream.ok) return res.status(502).json({ error: 'Unable to fetch remote photo.' });
      const arrayBuf = await upstream.arrayBuffer();
      return res.send(Buffer.from(arrayBuf));
    }

    return res.status(404).json({ error: 'Photo file not available.' });
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/photos', upload.single('photo'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please choose an image file to upload.' });
    }

    const uploaderName = String(req.body?.uploaderName || 'Wedding Guest')
      .trim()
      .slice(0, 80);
    const caption = String(req.body?.caption || '').trim().slice(0, 200);

    const created = await savePhotoRecord(req.file, {
      folder: 'shaddi_wedding/guest_photos',
      uploaderName: uploaderName || 'Wedding Guest',
      caption,
      isAdminAsset: false
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

apiRouter.delete('/photos/:id', requireAdmin, async (req, res, next) => {
  try {
    const ok = await deletePhoto(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Photo not found.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
