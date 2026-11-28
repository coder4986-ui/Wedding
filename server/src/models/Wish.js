import mongoose from 'mongoose';

const wishSchema = new mongoose.Schema(
  {
    guestName: { type: String, required: true, trim: true, maxlength: 100 },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    sentViaWhatsapp: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Wish = mongoose.model('Wish', wishSchema);
