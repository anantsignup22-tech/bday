// ─────────────────────────────────────────────────────────────
//  ✏️  EDIT THIS FILE to personalise the whole website.
//  Photos: drop image files into /public/photos and reference
//  them as "photos/your-file.jpg". Leave src empty ('') to show
//  the "Add photo" placeholder frame.
// ─────────────────────────────────────────────────────────────

export const config = {
  name: 'NAME',
  from: 'Your bestie',

  // The two big polaroids on the scrapbook home page
  heroPhotos: [
    { src: '', caption: 'us, always' },
    { src: '', caption: 'my favourite human' },
  ],

  // Memories gallery
  memories: [
    { src: '', caption: 'that one trip ✈️' },
    { src: '', caption: 'late night talks' },
    { src: '', caption: 'birthday #lastyear 🎂' },
    { src: '', caption: 'laughing till we cried' },
    { src: '', caption: 'coffee dates ☕' },
    { src: '', caption: 'our silly selfies' },
    { src: '', caption: 'golden hour 🌅' },
    { src: '', caption: 'forever favourite' },
  ],

  letter: {
    greeting: 'Dear NAME,',
    paragraphs: [
      'Happy birthday to the person who makes every ordinary day feel like a little celebration.',
      'Thank you for the laughs, the long talks, the patience, and for always being exactly who you are. The world really is brighter because you are in it.',
      'I hope this year brings you everything your heart has been quietly wishing for — and a few surprises you never saw coming.',
      'Keep shining, always.',
    ],
    signoff: 'With all my love,',
    signature: 'Your bestie 💗',
  },

  reasons: [
    'Your laugh is my favourite sound',
    'You always know what to say',
    'You remember the tiny things',
    'You make bad days better',
    'Your hugs fix everything',
    'You are kind to everyone',
    'You hype me up like no one else',
    'Our inside jokes are elite',
    'You are brave, even when scared',
    'You never judge, only love',
    'Every memory with you is gold',
    'You are simply you — and that is everything',
  ],

  wishes: [
    'Endless laughter 😂',
    'Big dreams coming true ✨',
    'Good health always 🧿',
    'Adventures & road trips 🚗',
    'Peace & soft mornings ☁️',
    'All the cake you want 🎂',
  ],
} as const;
