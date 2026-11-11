export const site = {
  name: 'PrintReady',
  description: 'Free tools to understand your image before you print. Check pixel dimensions and calculate print sizes privately in your browser.',
};

export const tools = [
  { title: 'Print size checker', description: 'Find the print size your pixels can support.', href: '/tools/print-size/', state: 'live', number: '01' },
  { title: 'KDP spine & cover calculator', description: 'Calculate paperback cover dimensions and check page limits.', href: '/tools/kdp-spine-calculator/', state: 'live', number: '02' },
  { title: 'Crop & ratio preview', description: 'See what fits, and what gets cropped.', state: 'planned', number: '03' },
  { title: 'Transparency & margins', description: 'Take a closer look at the edges of your PNG.', state: 'planned', number: '04' },
] as const;

// Only published routes belong in the sitemap. Planned tools have no public pages.
export const publishedRoutes = [
  '/',
  '/tools/print-size/',
  '/tools/kdp-spine-calculator/',
  '/guides/',
  '/guides/kdp-cover-size-bleed/',
  '/guides/pixels-and-print-size/',
  '/guides/photo-print-ppi/',
  '/guides/print-size-pixel-dimensions/',
  '/guides/phone-photo-print-size/',
  '/guides/low-resolution-warning-photo-print/',
  '/guides/walgreens-cvs-costco-print-resolution/',
  '/guides/instagram-whatsapp-screenshot-print-size/',
  '/about/',
  '/privacy/',
  '/disclosure/',
];
