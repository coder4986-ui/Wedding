import { toHindiText } from './transliterateHindi';

export const UI_STRINGS = {
  en: {
    navInvite: 'Invite',
    navWishes: 'Wishes',
    navPhotos: 'Photos',
    editBtn: 'Edit',
    tapScroll: 'Tap the scroll to open',
    weddingInvitation: 'Wedding Invitation',
    andWord: 'and',
    withWord: 'with',
    tilakLabel: 'Tilak',
    shaddiLabel: 'Shaddi',
    tapDateHint: 'Tap the date to add it to your calendar',
    addShaddiCal: 'Add Shaddi to Google Calendar',
    addTilakCal: 'Add Tilak (4 Mar 2027) to Calendar',
    showerPetalsAgain: 'Shower Petals Again',
    shubhMuhurat: 'Shubh Muhurat',
    theCelebrations: 'The Celebrations',
    swipeTapHint: 'Swipe sideways · Tap a card to open full screen',
    tapToOpen: 'Tap to open',
    colourTheme: 'Colour theme:',
    ourStoryFrames: 'Our Story in Frames',
    preWeddingShoot: 'Pre-Wedding Shoot',
    swipeGalleryHint: 'Swipe through the gallery',
    forCouplePrefix: 'For',
    sendYourWishes: 'Send Your Wishes',
    yourNamePlaceholder: 'Your name',
    wishPlaceholder: 'Write a message for the couple',
    sendWishesBtn: 'Send wishes',
    preparingBtn: 'Preparing...',
    openingWhatsapp: 'Opening WhatsApp with your message ready to send.',
    shareYourPhotos: 'Share Your Photos',
    sharePhotosSub: 'Clicked a lovely moment of the couple? Add it to their wedding album',
    yourNameOptional: 'Your name (optional)',
    tapAddPhotos: 'Tap to add photos of the couple',
    savedCloudAlbum: 'Saved to wedding cloud album',
    weddingAlbumCount: 'Wedding Album',
    uploadedLabel: 'Uploaded',
    uploadingLabel: 'Uploading',
    rsvpSub:
      'Your gracious presence will make our celebration truly special. We look forward to celebrating this joyous occasion with you',
    rsvpTitle: 'RSVP',
    confirmAttendanceBtn: 'Confirm Attendance Online',
    thankYouConfirming: 'Thank You for Confirming',
    updateRsvp: 'Update RSVP',
    fullNamePlaceholder: 'Your full name',
    phonePlaceholder: 'Phone number',
    attendingBtn: 'Attending',
    cantMakeItBtn: "Can't Make It",
    notePlaceholder: 'Arrival / blessing note (optional)',
    savingBtn: 'Saving...',
    submitRsvpBtn: 'Submit RSVP',
    theVenue: 'The Venue',
    venueGroundsNote: 'All celebrations are held at the venue grounds',
    openGoogleMaps: 'Open in Google Maps',
    downloadPhoto: 'Download',
    viewAllPhotos: 'View All Photos',
    photoUnavailable: 'Photo unavailable (please re-upload)'
  },
  hi: {
    navInvite: 'निमंत्रण',
    navWishes: 'शुभकामनाएँ',
    navPhotos: 'फ़ोटो',
    editBtn: 'संपादित',
    tapScroll: 'पत्रिका खोलने के लिए स्पर्श करें',
    weddingInvitation: 'शुभ विवाह निमंत्रण',
    andWord: 'संग',
    withWord: 'परिणय',
    tilakLabel: 'तिलक',
    shaddiLabel: 'शुभ विवाह',
    tapDateHint: 'कैलेंडर में जोड़ने के लिए तिथि पर स्पर्श करें',
    addShaddiCal: 'विवाह की तिथि गूगल कैलेंडर में जोड़ें',
    addTilakCal: 'तिलक (४ मार्च २०२७) कैलेंडर में जोड़ें',
    showerPetalsAgain: 'पुनः पुष्प वर्षा करें',
    shubhMuhurat: 'मांगलिक कार्यक्रम',
    theCelebrations: 'शुभ उत्सव',
    swipeTapHint: 'दाएँ-बाएँ स्वाइप करें · पूरा देखने के लिए कार्ड पर स्पर्श करें',
    tapToOpen: 'खोलने के लिए स्पर्श करें',
    colourTheme: 'परिधान रंग:',
    ourStoryFrames: 'मधुर स्मृतियाँ',
    preWeddingShoot: 'प्री-वेडिंग एल्बम',
    swipeGalleryHint: 'फ़ोटो देखने के लिए स्वाइप करें',
    forCouplePrefix: 'वर-वधू',
    sendYourWishes: 'अपनी शुभकामनाएँ भेजें',
    yourNamePlaceholder: 'आपका शुभ नाम',
    wishPlaceholder: 'वर-वधू के लिए मंगलकामना लिखें',
    sendWishesBtn: 'व्हाट्सऐप पर भेजें',
    preparingBtn: 'तैयार हो रहा है...',
    openingWhatsapp: 'आपका संदेश व्हाट्सऐप में खुल रहा है।',
    shareYourPhotos: 'अपने फ़ोटो साझा करें',
    sharePhotosSub: 'क्या आपने इस उत्सव के सुंदर पल कैद किए? विवाह एल्बम में जोड़ें',
    yourNameOptional: 'आपका नाम (वैकल्पिक)',
    tapAddPhotos: 'वर-वधू की फ़ोटो जोड़ने के लिए स्पर्श करें',
    savedCloudAlbum: 'विवाह एल्बम में सुरक्षित सहेजा गया',
    weddingAlbumCount: 'विवाह एल्बम',
    uploadedLabel: 'अपलोड पूर्ण',
    uploadingLabel: 'अपलोड हो रहा है',
    rsvpSub:
      'आपकी स्नेहमयी उपस्थिति हमारे इस मांगलिक उत्सव को और भी अविस्मरणीय बनाएगी। आपके स्वागत की प्रतीक्षा में',
    rsvpTitle: 'स्वागताकांक्षी',
    confirmAttendanceBtn: 'ऑनलाइन उपस्थिति दर्ज करें',
    thankYouConfirming: 'पुष्टि के लिए हृदय से धन्यवाद',
    updateRsvp: 'विवरण बदलें',
    fullNamePlaceholder: 'आपका पूरा नाम',
    phonePlaceholder: 'फ़ोन नंबर',
    attendingBtn: 'सम्मिलित होंगे',
    cantMakeItBtn: 'असमर्थ हैं',
    notePlaceholder: 'आगमन या मंगल संदेश (वैकल्पिक)',
    savingBtn: 'सहेजा जा रहा है...',
    submitRsvpBtn: 'उपस्थिति भेजें',
    theVenue: 'कार्यक्रम स्थल',
    venueGroundsNote: 'सभी मांगलिक कार्यक्रम इसी परिसर में संपन्न होंगे',
    openGoogleMaps: 'गूगल मैप्स में खोलें',
    downloadPhoto: 'डाउनलोड करें',
    viewAllPhotos: 'सभी फ़ोटो देखें',
    photoUnavailable: 'फ़ोटो उपलब्ध नहीं (कृपया पुनः अपलोड करें)'
  }
};

const EVENT_HINDI_MAP = {
  tilak: {
    dayNum: '०४',
    monthDay: 'मार्च २०२७, गुरुवार',
    title: 'तिलक समारोह',
    date: '४ मार्च २०२७, गुरुवार',
    time: 'सायं ५:०० बजे से',
    tagline: 'परिजनों के स्नेह, आशीष एवं मांगलिक गीतों के साथ तिलकोत्सव',
    dressCodeLabel: 'शाही केसरिया व स्वर्ण'
  },
  mehndi: {
    dayNum: '०६',
    monthDay: 'मार्च २०२७, शनिवार',
    title: 'मेहंदी',
    date: '६ मार्च २०२७, शनिवार',
    time: 'प्रातः ११:०० बजे से',
    tagline: 'मेहंदी के रंग, संगीत और हँसी-ठिठोली भरी मंगल सुबह',
    dressCodeLabel: 'हरे रंग की छटा'
  },
  sangeet: {
    dayNum: '०७',
    monthDay: 'मार्च २०२७, रविवार',
    title: 'संगीत संध्या',
    date: '७ मार्च २०२७, रविवार',
    time: 'सायं ७:०० बजे से',
    tagline: 'गीत, नृत्य और अविस्मरणीय खुशियों से सजी एक संगीतमय शाम',
    dressCodeLabel: 'रत्न रंग व चमक'
  },
  haldi: {
    dayNum: '०८',
    monthDay: 'मार्च २०२७, सोमवार',
    title: 'हल्दी रस्म',
    date: '८ मार्च २०२७, सोमवार',
    time: 'प्रातः ११:०० बजे से',
    tagline: 'हल्दी की पावन महक, परंपरा और स्नेह भरी उज्ज्वल सुबह',
    dressCodeLabel: 'पीला एवं श्वेत'
  },
  'shubh-vivah': {
    dayNum: '०९',
    monthDay: 'मार्च २०२७, मंगलवार',
    title: 'शुभ विवाह',
    date: '९ मार्च २०२७, मंगलवार',
    time: 'बारात · सायं ७:०० बजे | फेरे · रात्रि ८:३० बजे',
    tagline: 'बारात स्वागत, वरमाला और पावन परिणय बंधन की मंगल वेला',
    dressCodeLabel: 'शाही पेस्टल रंग'
  }
};

export function resolveInviteForLanguage(invite, lang) {
  if (lang !== 'hi') return invite;
  const hi = invite.hindi || {};
  const fallbackEvents = invite.celebrations || [];
  const hiEvents = Array.isArray(hi.celebrations) ? hi.celebrations : [];

  return {
    ...invite,
    groomName: hi.groomName?.trim() || toHindiText(invite.groomName),
    brideName: hi.brideName?.trim() || toHindiText(invite.brideName),
    tilakDateDisplay: hi.tilakDateDisplay?.trim() || '४ मार्च २०२७, गुरुवार',
    weddingDateDisplay: hi.weddingDateDisplay?.trim() || '९ मार्च २०२७, मंगलवार',
    weddingTimeDisplay: hi.weddingTimeDisplay?.trim() || toHindiText(invite.weddingTimeDisplay),
    venueName: hi.venueName?.trim() || toHindiText(invite.venueName),
    venueCity: hi.venueCity?.trim() || toHindiText(invite.venueCity),
    venueAddress: hi.venueAddress?.trim() || toHindiText(invite.venueAddress),
    grandparentsTitle: hi.grandparentsTitle?.trim() || 'स्नेहशील आशीर्वाद',
    grandparents:
      Array.isArray(hi.grandparents) && hi.grandparents.some((g) => g?.trim())
        ? hi.grandparents
        : (invite.grandparents || []).map((g) => toHindiText(g)),
    parentsInviteLine:
      hi.parentsInviteLine?.trim() || toHindiText(invite.parentsInviteLine),
    rsvpContacts: (invite.rsvpContacts || []).map((c) => ({
      ...c,
      name: toHindiText(c.name),
      relation: c.relation ? toHindiText(c.relation) : ''
    })),
    preWeddingPhotos: (invite.preWeddingPhotos || []).map((p) => ({
      ...p,
      caption: p.caption ? toHindiText(p.caption) : ''
    })),
    celebrations: fallbackEvents.map((ev, idx) => {
      const preset = EVENT_HINDI_MAP[ev.key] || {};
      const custom = hiEvents[idx] || {};
      return {
        ...ev,
        dayNum: custom.dayNum?.trim() || preset.dayNum || toHindiText(ev.dayNum),
        monthDay: custom.monthDay?.trim() || preset.monthDay || toHindiText(ev.monthDay),
        title: custom.title?.trim() || preset.title || toHindiText(ev.title),
        date: custom.date?.trim() || preset.date || toHindiText(ev.date),
        time: custom.time?.trim() || preset.time || toHindiText(ev.time),
        venue: custom.venue?.trim() || toHindiText(ev.venue),
        tagline: custom.tagline?.trim() || preset.tagline || toHindiText(ev.tagline),
        dressCodeLabel:
          custom.dressCodeLabel?.trim() || preset.dressCodeLabel || toHindiText(ev.dressCodeLabel)
      };
    })
  };
}
