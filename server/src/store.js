import mongoose from 'mongoose';
import { Invitation } from './models/Invitation.js';
import { Rsvp } from './models/Rsvp.js';
import { Wish } from './models/Wish.js';
import { Photo } from './models/Photo.js';
import { defaultInviteData } from './seed/defaultInvite.js';

const memoryStore = {
  invite: structuredClone(defaultInviteData),
  rsvps: [],
  wishes: [],
  photos: []
};

export function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

export async function ensureSeededInvite() {
  if (!isMongoConnected()) return memoryStore.invite;
  const existing = await Invitation.findOne({ slug: 'main' }).lean();
  if (existing) return existing;
  const created = await Invitation.create(defaultInviteData);
  return created.toObject();
}

export async function getInvite() {
  if (isMongoConnected()) {
    return ensureSeededInvite();
  }
  return memoryStore.invite;
}

export async function updateInvite(payload) {
  const cleanPayload = { ...payload, slug: 'main' };
  delete cleanPayload._id;
  delete cleanPayload.createdAt;
  delete cleanPayload.updatedAt;
  delete cleanPayload.__v;

  if (isMongoConnected()) {
    const updated = await Invitation.findOneAndUpdate(
      { slug: 'main' },
      { $set: cleanPayload },
      { upsert: true, new: true, runValidators: true }
    ).lean();
    return updated;
  }

  memoryStore.invite = { ...memoryStore.invite, ...cleanPayload };
  return memoryStore.invite;
}

export async function listRsvps() {
  if (isMongoConnected()) {
    return Rsvp.find().sort({ createdAt: -1 }).limit(200).lean();
  }
  return [...memoryStore.rsvps];
}

export async function createRsvp(payload) {
  if (isMongoConnected()) {
    const doc = await Rsvp.create(payload);
    return doc.toObject();
  }
  const item = {
    _id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    ...payload,
    createdAt: new Date().toISOString()
  };
  memoryStore.rsvps.unshift(item);
  return item;
}

export async function deleteRsvp(id) {
  if (isMongoConnected()) {
    const res = await Rsvp.findByIdAndDelete(id).lean();
    return Boolean(res);
  }
  const before = memoryStore.rsvps.length;
  memoryStore.rsvps = memoryStore.rsvps.filter((r) => String(r._id) !== String(id));
  return memoryStore.rsvps.length < before;
}

export async function listWishes() {
  if (isMongoConnected()) {
    return Wish.find().sort({ createdAt: -1 }).limit(200).lean();
  }
  return [...memoryStore.wishes];
}

export async function createWish(payload) {
  if (isMongoConnected()) {
    const doc = await Wish.create(payload);
    return doc.toObject();
  }
  const item = {
    _id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    ...payload,
    createdAt: new Date().toISOString()
  };
  memoryStore.wishes.unshift(item);
  return item;
}

export async function deleteWish(id) {
  if (isMongoConnected()) {
    const res = await Wish.findByIdAndDelete(id).lean();
    return Boolean(res);
  }
  const before = memoryStore.wishes.length;
  memoryStore.wishes = memoryStore.wishes.filter((w) => String(w._id) !== String(id));
  return memoryStore.wishes.length < before;
}

export async function listPhotos() {
  if (isMongoConnected()) {
    return Photo.find({ isAdminAsset: { $ne: true } }).sort({ createdAt: -1 }).limit(200).lean();
  }
  return memoryStore.photos
    .filter((p) => !p.isAdminAsset)
    .map(({ imageData, ...rest }) => rest);
}

export async function getPhotoById(id, includeData = false) {
  if (isMongoConnected()) {
    if (!mongoose.isValidObjectId(id)) return null;
    const q = Photo.findById(id);
    if (includeData) q.select('+imageData');
    return q.lean();
  }
  return memoryStore.photos.find((p) => String(p._id) === String(id)) || null;
}

export async function createPhoto(payload) {
  if (isMongoConnected()) {
    const _id = payload._id || new mongoose.Types.ObjectId();
    const doc = await Photo.create({ ...payload, _id });
    const obj = doc.toObject();
    delete obj.imageData;
    return obj;
  }
  const _id = payload._id || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const item = {
    _id: String(_id),
    ...payload,
    createdAt: new Date().toISOString()
  };
  memoryStore.photos.unshift(item);
  const { imageData, ...safe } = item;
  return safe;
}

export async function deletePhoto(id) {
  if (isMongoConnected()) {
    const res = await Photo.findByIdAndDelete(id).lean();
    return Boolean(res);
  }
  const before = memoryStore.photos.length;
  memoryStore.photos = memoryStore.photos.filter((p) => String(p._id) !== String(id));
  return memoryStore.photos.length < before;
}
