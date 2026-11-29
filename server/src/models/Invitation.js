import mongoose from 'mongoose';

const celebrationSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    dayNum: { type: String, default: '' },
    monthDay: { type: String, default: '' },
    tagline: { type: String, default: '' },
    title: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    artworkSlot: { type: String, required: true },
    artworkPath: { type: String, required: true },
    dressCodeLabel: { type: String, required: true },
    dressCodeColors: [{ type: String }]
  },
  { _id: false }
);

const rsvpContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    relation: { type: String, default: '' },
    phone: { type: String, required: true }
  },
  { _id: false }
);

const preWeddingSlotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    src: { type: String, required: true },
    caption: { type: String, default: '' }
  },
  { _id: false }
);

const invitationSchema = new mongoose.Schema(
  {
    slug: { type: String, default: 'main', unique: true },
    theme: { type: String, default: 'cream-olive' },
    ganeshInvocation: { type: String, required: true },
    shloka: { type: String, required: true },
    shlokaMeaning: { type: String, default: '' },
    monogram: { type: String, required: true },
    groomName: { type: String, required: true },
    brideName: { type: String, required: true },
    tilakDateDisplay: { type: String, default: '4th March 2027, Thursday' },
    weddingDateDisplay: { type: String, required: true },
    weddingTimeDisplay: { type: String, required: true },
    weddingStartIso: { type: String, required: true },
    weddingEndIso: { type: String, required: true },
    venueName: { type: String, required: true },
    venueCity: { type: String, required: true },
    venueAddress: { type: String, default: '' },
    grandparentsTitle: { type: String, default: 'With the blessings of' },
    grandparents: [{ type: String }],
    parentsInviteLine: { type: String, required: true },
    celebrations: [celebrationSchema],
    preWeddingPhotos: [preWeddingSlotSchema],
    rsvpContacts: [rsvpContactSchema],
    coupleWhatsappNumber: { type: String, required: true },
    hindi: {
      groomName: { type: String, default: '' },
      brideName: { type: String, default: '' },
      tilakDateDisplay: { type: String, default: '' },
      weddingDateDisplay: { type: String, default: '' },
      weddingTimeDisplay: { type: String, default: '' },
      venueName: { type: String, default: '' },
      venueCity: { type: String, default: '' },
      venueAddress: { type: String, default: '' },
      grandparentsTitle: { type: String, default: '' },
      grandparents: [{ type: String }],
      parentsInviteLine: { type: String, default: '' },
      celebrations: [
        {
          _id: false,
          key: { type: String, default: '' },
          dayNum: { type: String, default: '' },
          monthDay: { type: String, default: '' },
          tagline: { type: String, default: '' },
          title: { type: String, default: '' },
          date: { type: String, default: '' },
          time: { type: String, default: '' },
          venue: { type: String, default: '' },
          dressCodeLabel: { type: String, default: '' }
        }
      ]
    }
  },
  { timestamps: true }
);

export const Invitation = mongoose.model('Invitation', invitationSchema);
