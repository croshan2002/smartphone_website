// Single source of truth. The page, JSON-LD, llms.txt and the OG image all read from here.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.example.com').replace(/\/$/, '')

export const BRAND = {
  name: 'ONDA',
  legalName: 'ONDA Mobile',
  email: 'hello@example.com',
  city: 'Chennai',
  country: 'IN',
}

export const PRODUCT = {
  name: 'ONDA 3',
  sku: 'ONDA-3',
  tagline: 'A titanium phone with a 5× periscope camera and two-day battery',
  summary:
    'ONDA 3 is a 6.3-inch Android phone with a 120 Hz LTPO OLED display that reaches 3,000 nits, a 50 MP main camera with a 5× periscope telephoto, a titanium frame and a 5,000 mAh battery that lasts about two days and charges to 50% in 15 minutes.',
  currency: 'INR',
  warrantyYears: 1,
  softwareYears: 6,
}

export const STORAGE = [
  { id: '128', label: '128 GB', price: 69999 },
  { id: '256', label: '256 GB', price: 76999 },
  { id: '512', label: '512 GB', price: 89999 },
]

export const FINISHES = [
  { id: 'natural', name: 'Natural titanium', hex: '#b9b5ab' },
  { id: 'desert', name: 'Desert titanium', hex: '#c7b096' },
  { id: 'black', name: 'Black titanium', hex: '#2e2f33' },
  { id: 'blue', name: 'Blue titanium', hex: '#46546a' },
]

// The cinematic shots of the pinned stage, in order.
export const SHOTS = [
  {
    id: 'hero',
    title: 'ONDA 3',
    text: 'Tap the screen. It is a real, working phone, right here on the page.',
  },
  {
    id: 'display',
    title: '3,000 nits. Readable at noon.',
    text: 'A 6.3-inch LTPO OLED that runs at 120 Hz when you scroll and drops to 1 Hz when nothing moves, to save battery.',
  },
  {
    id: 'camera',
    title: '5× optical zoom in a 8.2 mm body',
    text: 'A folded periscope lens sits sideways inside the frame. Pair it with the 50 MP main sensor for 10× zoom at near-optical quality.',
  },
  {
    id: 'frame',
    title: 'Grade 5 titanium, 182 grams',
    text: 'Lighter than steel and harder to dent. The brushed edge is the only part you hold, so that is where the titanium goes.',
  },
  {
    id: 'battery',
    title: 'Two days on one charge',
    text: '5,000 mAh with a 3 nm chip. Fifteen minutes on the 65 W charger gets you to 50%; wireless charging runs at 25 W.',
  },
  {
    id: 'play',
    title: 'Go on, try it',
    text: 'Open the camera and switch lenses, play a song, or turn on dark mode in Settings and watch this whole page follow.',
  },
]

export const SPECS = [
  { name: 'Display', value: '6.3-inch LTPO OLED', note: '1–120 Hz, 3,000 nits peak, 2,640 × 1,216' },
  { name: 'Main camera', value: '50 MP, f/1.7', note: '1/1.3-inch sensor, optical stabilisation' },
  { name: 'Telephoto', value: '12 MP, 5× periscope', note: '120 mm equivalent, 10× near-optical' },
  { name: 'Ultra-wide', value: '48 MP, 120°', note: 'Macro focus from 2.5 cm' },
  { name: 'Chip', value: '3 nm, 8-core', note: '12 GB RAM' },
  { name: 'Battery', value: '5,000 mAh', note: '65 W wired, 25 W wireless, about 2 days' },
  { name: 'Build', value: 'Titanium frame', note: 'Glass back, IP68, 182 g, 8.2 mm thin' },
  { name: 'Software', value: 'Android 17', note: '6 years of OS and security updates' },
]

export const SWITCH_STEPS = [
  { title: 'Turn both phones on, side by side', text: 'Keep your old phone charged and unlocked, with Wi-Fi on.' },
  { title: 'Connect them', text: 'On the ONDA 3, choose "Copy from your old phone" and scan the code, or connect the two with a USB-C cable for the fastest copy.' },
  { title: 'Pick what to bring over', text: 'Photos, contacts, WhatsApp chats and apps copy across. About 20 minutes for 64 GB.' },
]

export const FAQ = [
  {
    q: 'How long does the ONDA 3 battery last?',
    a: 'About two days of normal use on one charge. Heavy use with gaming and lots of video brings that to a full day. The 5,000 mAh battery charges to 50% in 15 minutes on the 65 W charger.',
  },
  {
    q: 'What does 5× periscope zoom mean?',
    a: 'A periscope lens uses a prism to bend light sideways, so a long telephoto lens fits flat inside a thin phone. On the ONDA 3 it gives 5× optical zoom, and 10× with very little quality loss.',
  },
  {
    q: 'Is the charger in the box?',
    a: 'Yes. The ONDA 3 comes with a 65 W USB-C charger and a USB-C cable, plus a clear case.',
  },
  {
    q: 'How many years of updates will it get?',
    a: 'Six years of Android version updates and security patches from the launch date.',
  },
  {
    q: 'Is the ONDA 3 waterproof?',
    a: 'It is rated IP68, which means it survives being under 1.5 metres of fresh water for up to 30 minutes. Water damage is not covered by the warranty, so treat it as protection, not a feature.',
  },
  {
    q: 'Does it support dual SIM and 5G in India?',
    a: 'Yes. It takes one physical nano-SIM and one eSIM, and supports 5G on the bands used by Jio, Airtel and Vi.',
  },
  {
    q: 'Which storage should I pick?',
    a: '128 GB is enough if you keep photos in the cloud. Pick 256 GB if you shoot a lot of 4K video, and 512 GB if you keep your whole library on the phone. Storage cannot be expanded later.',
  },
]

export const LAST_UPDATED = '2026-12-01'

// Order the teardown takes parts off in: outermost first, so nothing passes through anything.
export const REMOVAL_ORDER = ['back', 'glass', 'coil', 'display', 'speaker', 'battery', 'frame', 'board', 'camera']

// The teardown viewer: every part, front (screen side) to back.
export const PARTS = [
  { id: 'glass', name: 'Cover glass', detail: 'Toughened aluminosilicate, 0.6 mm', text: 'Chemically hardened glass with an anti-reflective coating. The black border is printed on the inside, so it never wears off.' },
  { id: 'display', name: 'LTPO OLED panel', detail: '6.3-inch, 1–120 Hz, 3,000 nits', text: 'The panel is thinner than a credit card. Its flex cable folds behind it, and the fingerprint sensor reads through the pixels.' },
  { id: 'frame', name: 'Titanium frame', detail: 'Grade 5 titanium, aluminium mid-plate', text: 'The only part you hold. The thin plastic bands are antenna breaks that let 5G, Wi-Fi and GPS signals out of the metal.' },
  { id: 'board', name: 'Logic board', detail: '3 nm 8-core chip, 12 GB RAM', text: 'An L-shaped board wraps around the cameras. Metal shields over the chip, memory and modem block interference.' },
  { id: 'camera', name: 'Camera system', detail: '50 MP main · 48 MP ultra-wide · 12 MP 5× periscope', text: 'The telephoto lies on its side: a prism under the square window bends light 90° down a long lens, so 5× zoom fits in 8.2 mm.' },
  { id: 'battery', name: 'Battery', detail: '5,000 mAh, 19.35 Wh', text: 'Pull the two black tabs and the adhesive lets go, so the battery comes out without heat or prying. That makes it easy to replace.' },
  { id: 'speaker', name: 'Speaker, haptics, USB-C', detail: 'Stereo speaker, linear motor, USB-C 3.2', text: 'The bottom module holds the loudspeaker, the motor that makes taps feel like clicks, and the USB-C port on its own small board.' },
  { id: 'coil', name: 'Wireless charging', detail: '25 W coil with magnet ring + NFC', text: 'Copper coil on a ferrite sheet. The magnet ring snaps chargers into place, and the small loop above it is for tap-to-pay.' },
  { id: 'back', name: 'Glass back', detail: 'Frosted glass, camera island', text: 'Etched matte glass that hides fingerprints. Sapphire covers protect each lens, set in a raised island.' },
]
