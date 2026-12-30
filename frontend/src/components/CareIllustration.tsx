import React from 'react';

export const CareIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 460 270"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Warm flat-vector illustration of an older adult and family caregiver surrounded by botanical leaves, music notes, and soft glowing accents"
    className={`w-full h-full ${className}`}
  >
    <defs>
      <radialGradient id="warmGlowTop" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.55" />
        <stop offset="60%" stopColor="#FEF3C7" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#FAF7F2" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="tealGlowLeft" cx="35%" cy="60%" r="50%">
        <stop offset="0%" stopColor="#99F6E4" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#FAF7F2" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="creamCardBg" x1="0" y1="0" x2="460" y2="270" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF9" />
        <stop offset="100%" stopColor="#F5EFE4" />
      </linearGradient>
    </defs>

    {/* Warm Cream Canvas & Soft Glowing Accents */}
    <rect width="460" height="270" rx="16" fill="url(#creamCardBg)" />
    <circle cx="245" cy="118" r="115" fill="url(#warmGlowTop)" />
    <circle cx="145" cy="155" r="90" fill="url(#tealGlowLeft)" />
    <circle cx="378" cy="64" r="24" fill="#FEF3C7" opacity="0.85" />
    <circle cx="72" cy="54" r="14" fill="#CCFBF1" opacity="0.85" />
    <circle cx="398" cy="198" r="10" fill="#FDE68A" opacity="0.7" />

    {/* Gentle Botanical Leaves (Left Cluster) */}
    <path d="M42 238C40 198 62 168 88 154C84 186 68 214 42 238Z" fill="#0F766E" opacity="0.22" />
    <path d="M28 242C24 214 34 184 54 166C58 192 50 218 28 242Z" fill="#0F766E" opacity="0.85" />
    <path d="M62 246C70 212 94 190 120 182C108 208 88 230 62 246Z" fill="#14B8A6" opacity="0.75" />
    <path d="M46 244C46 212 62 184 82 170" stroke="#FAF7F2" strokeWidth="1.75" strokeLinecap="round" opacity="0.65" />

    {/* Gentle Botanical Leaves (Right Cluster) */}
    <path d="M412 240C418 202 398 172 372 158C376 190 390 216 412 240Z" fill="#0F766E" opacity="0.82" />
    <path d="M432 244C434 214 422 188 400 172C398 198 408 222 432 244Z" fill="#D97706" opacity="0.32" />
    <path d="M388 246C378 216 356 198 332 192C344 214 364 232 388 246Z" fill="#5EEAD4" opacity="0.75" />
    <path d="M398 134C414 118 422 96 418 76C400 88 390 108 398 134Z" fill="#0F766E" opacity="0.2" />

    {/* Soft Warm Ground Shadow / Sofa Cushion */}
    <rect x="92" y="218" width="276" height="24" rx="12" fill="#E7DEC8" opacity="0.75" />
    <path d="M114 218C114 186 138 164 170 164H294C324 164 346 186 346 218H114Z" fill="#F3EADF" />

    {/* Older Adult (Left, Warm Teal Cardigan & Silver Bun) */}
    <circle cx="152" cy="88" r="14" fill="#CBD5E1" />
    <circle cx="176" cy="96" r="26" fill="#F2C6A0" />
    <path d="M150 94C150 78 163 68 179 68C194 68 202 78 202 90C193 84 184 82 175 84C165 86 158 92 150 94Z" fill="#E2E8F0" />
    <circle cx="172" cy="98" r="6" stroke="#78350F" strokeWidth="1.75" fill="none" />
    <circle cx="188" cy="98" r="6" stroke="#78350F" strokeWidth="1.75" fill="none" />
    <line x1="178" y1="98" x2="182" y2="98" stroke="#78350F" strokeWidth="1.75" />
    <path d="M174 110C177 113 183 113 186 110" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
    <circle cx="180" cy="89" r="1.8" fill="#D97706" />

    <path d="M138 150C138 132 154 122 176 122C198 122 214 134 216 156L222 218H132L138 150Z" fill="#0F766E" />
    <path d="M160 124C170 138 182 156 184 218" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" opacity="0.9" />
    <path d="M196 148C210 156 220 170 228 180" stroke="#115E59" strokeWidth="15" strokeLinecap="round" />
    <circle cx="230" cy="182" r="8" fill="#F2C6A0" />

    {/* Family Caregiver (Right, Warm Amber Tunic) */}
    <path d="M254 84C254 66 268 56 286 56C304 56 316 68 316 88C316 104 312 118 304 124H264C256 116 254 102 254 84Z" fill="#292524" />
    <circle cx="282" cy="86" r="24" fill="#E8B288" />
    <path d="M258 82C264 66 280 60 296 66C303 69 306 76 306 84C296 76 282 74 268 80C264 82 260 84 258 82Z" fill="#292524" />
    <circle cx="273" cy="87" r="2" fill="#292524" />
    <circle cx="288" cy="87" r="2" fill="#292524" />
    <path d="M273 97C277 101 284 101 288 97" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />

    <path d="M244 146C246 126 262 114 284 114C308 114 324 128 326 152L332 218H236L244 146Z" fill="#D97706" />
    <path d="M266 116C260 138 256 168 254 218" stroke="#0F766E" strokeWidth="6" strokeLinecap="round" opacity="0.88" />
    <path d="M252 146C242 160 236 172 232 180" stroke="#B45309" strokeWidth="14" strokeLinecap="round" />
    <circle cx="231" cy="181" r="7.5" fill="#E8B288" />

    {/* Shared Warm Teacup Accent */}
    <rect x="208" y="198" width="26" height="18" rx="6" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
    <path d="M234 203C239 203 241 211 234 212" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
    <path d="M216 192C216 188 220 186 218 182" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
    <path d="M224 192C224 188 228 186 226 182" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

    {/* Floating Music Notes */}
    <g transform="translate(88, 72)">
      <circle cx="6" cy="22" r="5" fill="#D97706" />
      <circle cx="22" cy="18" r="5" fill="#D97706" />
      <path d="M10 22V6L26 2V18" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g transform="translate(342, 74)">
      <circle cx="6" cy="20" r="4.5" fill="#0F766E" />
      <path d="M10 20V4L21 8" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g transform="translate(222, 30)">
      <circle cx="5" cy="16" r="4" fill="#F59E0B" />
      <path d="M8.5 16V3L17 6" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    <path d="M124 44L126.5 50.5L133 53L126.5 55.5L124 62L121.5 55.5L115 53L121.5 50.5L124 44Z" fill="#F59E0B" opacity="0.75" />
    <path d="M328 134L330 139L335 141L330 143L328 148L326 143L321 141L326 139L328 134Z" fill="#0F766E" opacity="0.55" />
  </svg>
);

export const PatientWelcomeIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 420 260"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Warm flat-vector illustration of a sunny veranda table with herbal tea, blooming jasmine flowers, and calm music notes"
    className={`w-full h-full ${className}`}
  >
    <defs>
      <linearGradient id="welcomeBg" x1="0" y1="0" x2="420" y2="260" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF8" />
        <stop offset="100%" stopColor="#F3ECE0" />
      </linearGradient>
      <radialGradient id="sunGlow" cx="72%" cy="28%" r="52%">
        <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.85" />
        <stop offset="65%" stopColor="#FEF3C7" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#FAF7F2" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="420" height="260" rx="16" fill="url(#welcomeBg)" />
    <circle cx="305" cy="72" r="105" fill="url(#sunGlow)" />

    {/* Warm Sun & Soft Arches */}
    <circle cx="312" cy="64" r="28" fill="#F59E0B" opacity="0.85" />
    <circle cx="312" cy="64" r="40" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 5" opacity="0.45" />
    <path d="M40 212C40 130 98 76 172 76C246 76 304 130 304 212" stroke="#E7DEC8" strokeWidth="2" />

    {/* Botanical Teal & Amber Leaves */}
    <path d="M48 220C44 176 66 142 96 124C92 162 74 194 48 220Z" fill="#0F766E" opacity="0.85" />
    <path d="M74 222C84 186 108 164 136 154C124 182 102 206 74 222Z" fill="#14B8A6" opacity="0.75" />
    <path d="M366 220C372 182 354 150 326 136C330 168 344 196 366 220Z" fill="#0F766E" opacity="0.75" />
    <path d="M342 222C332 192 312 174 288 166C300 190 318 208 342 222Z" fill="#D97706" opacity="0.35" />

    {/* Veranda Table */}
    <rect x="90" y="198" width="240" height="16" rx="8" fill="#0F766E" opacity="0.18" />
    <rect x="106" y="190" width="208" height="12" rx="6" fill="#0F766E" />

    {/* Terracotta Flower Vase with Jasmine & Marigold */}
    <path d="M138 190L144 148H176L182 190H138Z" fill="#D97706" />
    <rect x="140" y="142" width="40" height="8" rx="4" fill="#B45309" />
    <path d="M160 142V110" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M150 142L140 116" stroke="#0F766E" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M170 142L180 118" stroke="#0F766E" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="160" cy="106" r="10" fill="#F59E0B" />
    <circle cx="160" cy="106" r="4.5" fill="#FEF3C7" />
    <circle cx="138" cy="114" r="8" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
    <circle cx="138" cy="114" r="3" fill="#F59E0B" />
    <circle cx="182" cy="116" r="8" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
    <circle cx="182" cy="116" r="3" fill="#F59E0B" />

    {/* Warm Brass Teacup & Saucer */}
    <ellipse cx="248" cy="188" rx="30" ry="5" fill="#D97706" opacity="0.35" />
    <path d="M226 160H270V174C270 183 260 188 248 188C236 188 226 183 226 174V160Z" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.5" />
    <path d="M270 164C278 164 280 176 270 178" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M240 150C240 144 245 141 243 135" stroke="#D97706" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    <path d="M254 150C254 144 259 141 257 135" stroke="#D97706" strokeWidth="2" strokeLinecap="round" opacity="0.8" />

    {/* Gentle Music Note Accent */}
    <g transform="translate(202, 58)">
      <circle cx="6" cy="22" r="5" fill="#0F766E" />
      <circle cx="22" cy="18" r="5" fill="#0F766E" />
      <path d="M10 22V6L26 2V18" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

export const CourtyardSceneIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 560 320"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Warm flat-vector illustration of a morning veranda courtyard with jasmine blossoms and tea"
    className={`w-full h-full ${className}`}
  >
    <defs>
      <linearGradient id="courtyardSky" x1="0" y1="0" x2="560" y2="320" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF7" />
        <stop offset="100%" stopColor="#F5EFE3" />
      </linearGradient>
    </defs>
    <rect width="560" height="320" rx="16" fill="url(#courtyardSky)" />
    <circle cx="445" cy="76" r="52" fill="#FEF3C7" />
    <circle cx="445" cy="76" r="32" fill="#F59E0B" opacity="0.85" />

    {/* Veranda Pillars & Arch */}
    <path d="M56 260V116C56 80 86 52 124 52H286C324 52 354 80 354 116V260" stroke="#D6C7B2" strokeWidth="3" fill="#FFFDF9" fillOpacity="0.5" />
    <rect x="36" y="256" width="488" height="24" rx="10" fill="#E7DEC8" />

    {/* Botanical Foliage */}
    <path d="M74 256C68 212 94 176 126 160C120 198 102 228 74 256Z" fill="#0F766E" opacity="0.82" />
    <path d="M106 256C118 220 144 198 172 188C158 216 134 240 106 256Z" fill="#14B8A6" opacity="0.72" />
    <path d="M472 256C478 212 456 176 426 158C430 196 446 228 472 256Z" fill="#0F766E" opacity="0.8" />

    {/* Brass Jasmine Urli Bowl */}
    <ellipse cx="220" cy="248" rx="64" ry="12" fill="#D97706" opacity="0.28" />
    <path d="M168 214H272C270 238 250 250 220 250C190 250 170 238 168 214Z" fill="#D97706" />
    <ellipse cx="220" cy="214" rx="52" ry="10" fill="#CCFBF1" stroke="#B45309" strokeWidth="2.5" />
    {/* Floating Jasmine Blossoms */}
    <circle cx="198" cy="213" r="6" fill="#FFFFFF" />
    <circle cx="220" cy="216" r="6.5" fill="#FFFFFF" />
    <circle cx="242" cy="212" r="6" fill="#FFFFFF" />
    <circle cx="210" cy="210" r="5" fill="#FFFFFF" />
    <circle cx="198" cy="213" r="2" fill="#F59E0B" />
    <circle cx="220" cy="216" r="2.2" fill="#F59E0B" />
    <circle cx="242" cy="212" r="2" fill="#F59E0B" />

    {/* Morning Tea Tray */}
    <rect x="314" y="226" width="96" height="12" rx="6" fill="#0F766E" />
    <path d="M336 200H372V214C372 222 364 226 354 226C344 226 336 222 336 214V200Z" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.2" />
    <path d="M372 204C378 204 380 214 372 216" stroke="#0F766E" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M348 192C348 186 353 183 351 177" stroke="#D97706" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    <path d="M360 192C360 186 365 183 363 177" stroke="#D97706" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
  </svg>
);

export const GardenSceneIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 560 320"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Warm flat-vector illustration of a balcony garden with marigold, hibiscus, and tulsi plants"
    className={`w-full h-full ${className}`}
  >
    <defs>
      <linearGradient id="gardenBg" x1="0" y1="0" x2="560" y2="320" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF8" />
        <stop offset="100%" stopColor="#F2ECE0" />
      </linearGradient>
    </defs>
    <rect width="560" height="320" rx="16" fill="url(#gardenBg)" />
    <circle cx="110" cy="78" r="46" fill="#FEF3C7" />
    <circle cx="110" cy="78" r="28" fill="#F59E0B" opacity="0.85" />

    {/* Balcony Railing & Base */}
    <rect x="44" y="254" width="472" height="22" rx="10" fill="#E5DCCB" />
    <line x1="60" y1="196" x2="500" y2="196" stroke="#D6C7B2" strokeWidth="4" strokeLinecap="round" />

    {/* Tulsi Planter (Left) */}
    <path d="M108 254L116 208H176L184 254H108Z" fill="#0F766E" />
    <rect x="110" y="200" width="72" height="10" rx="5" fill="#115E59" />
    <path d="M146 200V146" stroke="#0F766E" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="130" cy="166" rx="14" ry="8" transform="rotate(-25 130 166)" fill="#14B8A6" />
    <ellipse cx="162" cy="164" rx="14" ry="8" transform="rotate(25 162 164)" fill="#14B8A6" />
    <ellipse cx="146" cy="142" rx="10" ry="14" fill="#0F766E" />

    {/* Marigold Terracotta Pot (Center) */}
    <path d="M238 254L246 196H314L322 254H238Z" fill="#D97706" />
    <rect x="240" y="188" width="80" height="12" rx="6" fill="#B45309" />
    <path d="M280 188V126" stroke="#0F766E" strokeWidth="3" strokeLinecap="round" />
    <path d="M264 188L250 142" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M296 188L310 144" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="280" cy="118" r="20" fill="#F59E0B" />
    <circle cx="280" cy="118" r="10" fill="#FDE68A" />
    <circle cx="246" cy="138" r="16" fill="#D97706" />
    <circle cx="246" cy="138" r="7" fill="#FEF3C7" />
    <circle cx="314" cy="140" r="15" fill="#F59E0B" />
    <circle cx="314" cy="140" r="6" fill="#FEF3C7" />

    {/* Hibiscus Pot (Right) */}
    <path d="M378 254L384 210H436L442 254H378Z" fill="#0F766E" opacity="0.9" />
    <path d="M410 210V146" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="410" cy="132" r="18" fill="#E11D48" opacity="0.82" />
    <circle cx="410" cy="132" r="6" fill="#FDE68A" />
    <ellipse cx="392" cy="170" rx="14" ry="8" transform="rotate(-20 392 170)" fill="#14B8A6" />
    <ellipse cx="428" cy="174" rx="14" ry="8" transform="rotate(20 428 174)" fill="#14B8A6" />
  </svg>
);

export const MusicInstrumentIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 420 280"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Warm flat-vector illustration of classical sitar and tabla instruments with floating music notes"
    className={`w-full h-full ${className}`}
  >
    <defs>
      <linearGradient id="musicBg" x1="0" y1="0" x2="420" y2="280" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF8" />
        <stop offset="100%" stopColor="#F3ECE0" />
      </linearGradient>
    </defs>
    <rect width="420" height="280" rx="16" fill="url(#musicBg)" />
    <circle cx="210" cy="145" r="95" fill="#FEF3C7" opacity="0.55" />
    <circle cx="210" cy="145" r="120" stroke="#0F766E" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.22" />

    {/* Mat */}
    <rect x="64" y="218" width="292" height="24" rx="12" fill="#0F766E" opacity="0.16" />

    {/* Sitar (Warm Amber & Teak) */}
    <g transform="rotate(-22 175 165)">
      <circle cx="145" cy="185" r="42" fill="#D97706" />
      <circle cx="145" cy="185" r="28" fill="#F59E0B" opacity="0.65" />
      <rect x="140" y="54" width="12" height="105" rx="6" fill="#B45309" />
      <circle cx="146" cy="54" r="10" fill="#0F766E" />
      <line x1="143" y1="62" x2="143" y2="180" stroke="#FEF3C7" strokeWidth="1.5" />
      <line x1="149" y1="62" x2="149" y2="180" stroke="#FEF3C7" strokeWidth="1.5" />
    </g>

    {/* Tabla Pair */}
    <ellipse cx="268" cy="204" rx="32" ry="26" fill="#0F766E" />
    <ellipse cx="268" cy="182" rx="30" ry="11" fill="#FFFDF8" stroke="#115E59" strokeWidth="3" />
    <circle cx="268" cy="182" r="10" fill="#292524" opacity="0.82" />

    <path d="M312 182H352L346 224H318L312 182Z" fill="#D97706" />
    <ellipse cx="332" cy="182" rx="20" ry="8" fill="#FFFDF8" stroke="#B45309" strokeWidth="2.5" />
    <circle cx="332" cy="182" r="7" fill="#292524" opacity="0.82" />

    {/* Floating Music Notes */}
    <g transform="translate(82, 54)">
      <circle cx="6" cy="22" r="5" fill="#0F766E" />
      <circle cx="22" cy="18" r="5" fill="#0F766E" />
      <path d="M10 22V6L26 2V18" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g transform="translate(306, 56)">
      <circle cx="6" cy="20" r="5" fill="#D97706" />
      <path d="M10 20V4L22 8" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g transform="translate(232, 34)">
      <circle cx="5" cy="16" r="4" fill="#F59E0B" />
      <path d="M8.5 16V3L17 6" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

export const MeeraAvatarSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="32" fill="#FEF3C7" />
    <circle cx="20" cy="24" r="7" fill="#CBD5E1" />
    <path d="M16 56C16 44 23 38 32 38C41 38 48 44 48 56" fill="#0F766E" />
    <path d="M25 40L32 56" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="32" cy="26" r="12" fill="#F2C6A0" />
    <path d="M20 25C20 17 26 13 33 13C40 13 44 18 44 24C39 20 35 19 30 20C26 21 23 23 20 25Z" fill="#E2E8F0" />
    <circle cx="32" cy="22" r="1.4" fill="#D97706" />
    <circle cx="28" cy="26" r="3" stroke="#78350F" strokeWidth="1.2" />
    <circle cx="36" cy="26" r="3" stroke="#78350F" strokeWidth="1.2" />
    <line x1="31" y1="26" x2="33" y2="26" stroke="#78350F" strokeWidth="1.2" />
    <path d="M29 32C31 34 33 34 35 32" stroke="#9A3412" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const RaghavAvatarSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="32" fill="#CCFBF1" />
    <path d="M16 56C16 44 23 38 32 38C41 38 48 44 48 56" fill="#D97706" />
    <path d="M26 39L32 47L38 39" fill="#FFFBEB" />
    <circle cx="32" cy="26" r="12" fill="#E8B288" />
    <path d="M20 24C20 16 26 13 32 13C38 13 44 16 44 24C40 19 36 18 32 18C28 18 24 19 20 24Z" fill="#CBD5E1" />
    <circle cx="28" cy="26" r="3" stroke="#1E293B" strokeWidth="1.2" />
    <circle cx="36" cy="26" r="3" stroke="#1E293B" strokeWidth="1.2" />
    <line x1="31" y1="26" x2="33" y2="26" stroke="#1E293B" strokeWidth="1.2" />
    <path d="M28 31C30 29.5 34 29.5 36 31" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
    <path d="M29.5 33.5C31 35 33 35 34.5 33.5" stroke="#7C2D12" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const ElderInitialAvatar: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-12 h-12',
}) => {
  const lower = name.toLowerCase();
  if (lower.includes('meera') || lower.includes('asha')) {
    return <MeeraAvatarSvg className={className} />;
  }
  if (lower.includes('raghav')) {
    return <RaghavAvatarSvg className={className} />;
  }
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      className={`rounded-full bg-teal-700 text-amber-50 font-display font-bold flex items-center justify-center border-2 border-amber-200 shrink-0 ${className}`}
      aria-hidden="true"
    >
      {initials || 'LC'}
    </div>
  );
};
