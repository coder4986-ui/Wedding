# Shaddi — Mobile-First MERN Wedding Invitation

A mobile-first, Indian printed-card style wedding invitation web app built with the **MERN stack** (MongoDB, Express, React + Vite, Node.js).

## Features

- **10-Card Scrollable Invite Flow**:
  1. Shri Ganesh invocation + word-by-word Sanskrit shloka
  2. Interactive rolled paper scroll with monogram (`Tap to open`), falling rose & lotus petals, and **Add to Google Calendar** button
  3. Blessings of elders (animated hanging bells & lotuses)
  4. The Families invitation
  5. Horizontal swipe **Celebrations** cards (**Tilak**, **Mehndi**, **Sangeet**, **Haldi**, **Shubh Vivah**) with dress-code colour themes underneath and full-screen view on tap
  6. Horizontal swipe **Pre-Wedding Shoot** gallery with full-screen lightbox
  7. **Send Your Wishes** (saves to MongoDB + opens WhatsApp pre-filled)
  8. **Share Your Photos** (multi-photo upload with progress bar, checkmark ticks, Cloudinary / local storage + MongoDB)
  9. **RSVP** (family phone links + online attendance form)
  10. **The Venue** + **Open in Google Maps**
- **English / Hindi (`EN | हिं`) Language Toggle** with automatic English-to-Devanagari transliteration plus custom Hindi overrides.
- **Passcode-Protected `/admin` Panel** to edit couple names, dates, venue, events, dress codes, pre-wedding photos, and moderate RSVPs, wishes, and album photos.

## Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Configure environment variables by copying `server/.env.example` to `server/.env` and filling in your MongoDB URI, Cloudinary keys, and `ADMIN_PASSCODE`.
3. Start both backend and frontend in development mode:
   ```bash
   npm run dev
   ```
