export const site = {
  name: 'PrintReady',
  description: 'Free tools to understand your image before you print. Check pixel dimensions and calculate print sizes privately in your browser.',
};

export const tools = [
  { title: 'Print size checker', description: 'Compare six frame sizes, check PPI after cropping and save a full-resolution JPEG copy.', href: '/tools/print-size/', state: 'live', number: '01', tag: 'PHOTO & ART PRINT' },
  { title: 'KDP spine & cover calculator', description: 'Calculate paperback cover dimensions, spine width, bleed, and check page limits.', href: '/tools/kdp-spine-calculator/', state: 'live', number: '02', tag: 'PAPERBACK PUBLISHING' },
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
  '/guides/photo-crop-or-white-border/',
  '/guides/low-resolution-warning-photo-print/',
  '/guides/walgreens-cvs-costco-print-resolution/',
  '/guides/instagram-whatsapp-screenshot-print-size/',
  '/about/',
  '/privacy/',
  '/disclosure/',
];
