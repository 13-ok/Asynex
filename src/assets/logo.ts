// Export the official Asynex Siksha logo from CAS.png
import casLogo from '../../CAS.png';

export const ASYNEX_LOGO = casLogo;

// Default high-resolution School Crest (Shree Saraswati Basic School)
export const DEFAULT_SCHOOL_LOGO = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <defs>
    <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="50%" stop-color="#172554"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="50%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
  </defs>

  <!-- Ornate Outer Academic Shield -->
  <path d="M80 12 L140 38 V88 C140 120 80 150 80 150 C80 150 20 120 20 88 V38 Z" fill="url(#shieldGrad)" stroke="url(#goldGrad)" stroke-width="5" />
  
  <!-- Inner Golden Crest Line -->
  <path d="M80 20 L132 43 V85 C132 113 80 140 80 140 C80 140 28 113 28 85 V43 Z" fill="none" stroke="#fef3c7" stroke-width="1.5" stroke-dasharray="3,2" opacity="0.6"/>
  
  <!-- Sacred Saraswati Lotus Base -->
  <path d="M80 115 C72 105 60 106 52 114 C62 120 72 122 80 124 C88 122 98 120 108 114 C100 106 88 105 80 115 Z" fill="#fbbf24"/>
  <path d="M80 108 C68 95 56 102 46 110 C56 116 70 118 80 120 C90 118 104 116 114 110 C104 102 92 95 80 108 Z" fill="#f59e0b" opacity="0.8"/>
  
  <!-- Open Book of Knowledge -->
  <path d="M50 78 C62 74 72 76 80 82 C88 76 98 74 110 78 V100 C98 96 88 98 80 104 C72 98 62 96 50 100 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
  <path d="M80 82 V104" stroke="#94a3b8" stroke-width="2"/>
  
  <!-- Torch of Wisdom with Rising Sun -->
  <path d="M76 46 L84 46 L82 72 L78 72 Z" fill="#fbbf24"/>
  <path d="M80 34 C77 39 74 42 80 47 C86 42 83 39 80 34 Z" fill="#ef4444"/>
  <circle cx="80" cy="42" r="3" fill="#facc15"/>
  
  <!-- Stars of Excellence -->
  <polygon points="44,52 46,57 51,57 47,60 49,65 44,62 39,65 41,60 37,57 42,57" fill="#fbbf24"/>
  <polygon points="116,52 118,57 123,57 119,60 121,65 116,62 111,65 113,60 109,57 114,57" fill="#fbbf24"/>
  
  <!-- Academic Ribbon -->
  <path d="M36 136 L80 148 L124 136 L116 148 L80 156 L44 148 Z" fill="url(#goldGrad)"/>
  <text x="80" y="145" font-size="7" font-weight="900" font-family="sans-serif" text-anchor="middle" fill="#1e1b4b" letter-spacing="1">ज्ञानम् परमं ध्येयम्</text>
</svg>
`)}`;
