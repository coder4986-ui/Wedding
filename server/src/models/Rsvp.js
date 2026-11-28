import mongoose from 'mongoose';

const rsvpSchema = new mongoose.Schema(
  {
    guestName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    attending: {
      type: String,
      enum: ['attending', 'declined'],
      default: 'attending'
    },
    guestCount: { type: Number, min: 1, max: 20, default: 1 },
    events: [{ type: String }],
    note: { type: String, trim: true, maxlength: 400, default: '' }
  },
  { timestamps: true }
);

export const Rsvp = mongoose.model('Rsvp', rsvpSchema);
