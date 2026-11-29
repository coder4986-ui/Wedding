import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true },
    uploaderName: { type: String, trim: true, maxlength: 80, default: 'Wedding Guest' },
    caption: { type: String, trim: true, maxlength: 200, default: '' },
    isAdminAsset: { type: Boolean, default: false },
    imageData: { type: Buffer, select: false }
  },
  { timestamps: true }
);

export const Photo = mongoose.model('Photo', photoSchema);
