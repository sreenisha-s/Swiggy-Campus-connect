export const FALLBACK_FOOD_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFF7ED"/>
        <stop offset="100%" stop-color="#FFEDD5"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#bg)"/>
    <circle cx="400" cy="230" r="110" fill="#FFFFFF" stroke="#FC8019" stroke-width="6"/>
    <circle cx="400" cy="230" r="78" fill="#FFF7ED" stroke="#FDBA74" stroke-width="3" stroke-dasharray="8 6"/>
    <path d="M365 210 C385 180, 415 180, 435 210 C445 225, 445 255, 400 268 C355 255, 355 225, 365 210 Z" fill="#FC8019" opacity="0.88"/>
    <text x="400" y="390" text-anchor="middle" font-family="system-ui, sans-serif" font-size="24" font-weight="700" fill="#C2410C">Swiggy Campus Connect</text>
    <text x="400" y="420" text-anchor="middle" font-family="system-ui, sans-serif" font-size="15" fill="#9A3412">Demo Meal Preview</text>
  </svg>
`);
