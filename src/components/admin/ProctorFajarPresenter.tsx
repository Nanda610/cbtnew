import React from 'react';

export interface ProctorFajarPresenterProps {
  isSpeaking: boolean;
  eyeBlink: boolean;
  mouthOpen: boolean;
  activePose?: 'welcome' | 'pointing' | 'clasped' | 'tablet' | 'auto';
  schoolName?: string;
  enableBreath?: boolean;
}

/**
 * AI Digital Human Presenter — Pak Fajar (Proktor IT & Pemandu Teknis CBT)
 * Karakter Pemandu Ujian Virtual Pria Dewasa 90% fotorealistik,
 * mengenakan kemeja formal rapi dengan dasi biru tua, rompi proktor / lanyard "PROKTOR UTAMA CBT",
 * potongan rambut profesional, anatomi proporsional tubuh manusia nyata,
 * kedipan mata alami, sinkronisasi gerak bibir, dan gestur pemandu yang sigap.
 */
export const ProctorFajarPresenter: React.FC<ProctorFajarPresenterProps> = ({
  isSpeaking,
  eyeBlink,
  mouthOpen,
  activePose = 'pointing',
  schoolName = 'SMP Negeri',
  enableBreath = true,
}) => {
  const isPointing = activePose === 'pointing' || activePose === 'auto';
  const isWelcome = activePose === 'welcome';
  const isClasped = activePose === 'clasped';
  const isTablet = activePose === 'tablet';

  return (
    <g className="proctor-fajar-presenter-root">
      <defs>
        {/* ================================================================= */}
        {/* 1. REALISTIC MALE ASIAN / INDONESIAN SKIN SHADING                */}
        {/* ================================================================= */}
        <linearGradient id="fajarSkinBase" x1="25%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#fde2d4" />
          <stop offset="40%" stopColor="#f3cca8" />
          <stop offset="80%" stopColor="#dba781" />
          <stop offset="100%" stopColor="#bf8963" />
        </linearGradient>

        <radialGradient id="fajarFaceContour" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#fff3ea" stopOpacity="0.8" />
          <stop offset="60%" stopColor="#f3cca8" stopOpacity="0.3" />
          <stop offset="88%" stopColor="#c58f6b" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#9a6745" stopOpacity="0.95" />
        </radialGradient>

        <linearGradient id="fajarNeckShadow" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#7a4b2e" />
          <stop offset="45%" stopColor="#9e6945" />
          <stop offset="100%" stopColor="#dfb290" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 2. REALISTIC HAIR (DEEP BROWN WITH MODERN POMP TEXTURE & SHEEN)  */}
        {/* ================================================================= */}
        <linearGradient id="fajarHairBase" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e1b18" />
          <stop offset="50%" stopColor="#120f0d" />
          <stop offset="100%" stopColor="#080706" />
        </linearGradient>

        <linearGradient id="fajarHairSheen" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#45382e" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#8d7463" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#45382e" stopOpacity="0.2" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 3. PROCTOR SHIRT & VEST (SLATE BLUE / DEEP CHARCOAL)             */}
        {/* ================================================================= */}
        <linearGradient id="fajarShirt" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="50%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>

        <linearGradient id="fajarVest" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="50%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>

        <linearGradient id="fajarTie" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0369a1" />
          <stop offset="50%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#075985" />
        </linearGradient>

        <linearGradient id="fajarTrousers" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="50%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#090d16" />
        </linearGradient>

        {/* Lanyard Proktor IT */}
        <linearGradient id="proctorLanyard" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 4. REALISTIC MALE IRIS                                           */}
        {/* ================================================================= */}
        <radialGradient id="fajarIris" cx="42%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#1c1917" />
          <stop offset="40%" stopColor="#292524" />
          <stop offset="75%" stopColor="#44403c" />
          <stop offset="95%" stopColor="#1c1917" />
        </radialGradient>

        {/* ================================================================= */}
        {/* 5. HOLOGRAM STAGE PEDESTAL                                       */}
        {/* ================================================================= */}
        <radialGradient id="fajarStageGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#0284c7" stopOpacity="0.4" />
          <stop offset="80%" stopColor="#0369a1" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ----------------------------------------------------------------- */}
      {/* HOLOGRAM PEDESTAL RINGS                                            */}
      {/* ----------------------------------------------------------------- */}
      <g transform="translate(140, 452)">
        <ellipse cx="0" cy="0" rx="80" ry="14" fill="url(#fajarStageGlow)" />
        <ellipse cx="0" cy="0" rx="86" ry="15" fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="6 4" opacity="0.75">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="18s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="0" cy="0" rx="62" ry="10" fill="none" stroke="#60a5fa" strokeWidth="1" strokeDasharray="3 3" opacity="0.6">
          <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="12s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="0" cy="0" rx="38" ry="6" fill="#020617" opacity="0.8" />
      </g>

      {/* ----------------------------------------------------------------- */}
      {/* FULL BODY MAIN RIG: HEAD-TO-BODY RATIO 1:7.5 (HUMAN REALISTIC)     */}
      {/* ----------------------------------------------------------------- */}
      <g
        className="fajar-fullbody"
        style={{
          transformOrigin: '140px 450px',
          animation: enableBreath ? 'fajarBreath 4.2s ease-in-out infinite' : 'none',
        }}
      >
        <style>{`
          @keyframes fajarBreath {
            0%, 100% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-3.2px) scale(1.005); }
          }
        `}</style>

        {/* =============================================================== */}
        {/* FEET & POLISHED LEATHER SHOES                                    */}
        {/* =============================================================== */}
        <g id="fajarFeet">
          {/* Left Shoe */}
          <g transform="translate(118, 428)">
            <ellipse cx="0" cy="18" rx="12" ry="6" fill="#090d16" />
            <path d="M-10 12 L-10 19 Q0 23 10 19 L10 12 Q0 15 -10 12 Z" fill="#0f172a" />
            <path d="M-8 14 Q0 12 8 14" stroke="#475569" strokeWidth="0.9" fill="none" opacity="0.65" />
          </g>
          {/* Right Shoe */}
          <g transform="translate(162, 428)">
            <ellipse cx="0" cy="18" rx="12" ry="6" fill="#090d16" />
            <path d="M-10 12 L-10 19 Q0 23 10 19 L10 12 Q0 15 -10 12 Z" fill="#0f172a" />
            <path d="M-8 14 Q0 12 8 14" stroke="#475569" strokeWidth="0.9" fill="none" opacity="0.65" />
          </g>
        </g>

        {/* =============================================================== */}
        {/* LEGS & FORMAL TAILORED TROUSERS                                  */}
        {/* =============================================================== */}
        <g id="fajarTrousers">
          {/* Left Leg */}
          <path d="M 112 250 L 136 250 L 132 432 L 108 432 Z" fill="url(#fajarTrousers)" stroke="#334155" strokeWidth="0.8" />
          <line x1="122" y1="260" x2="120" y2="430" stroke="#020617" strokeWidth="1.2" opacity="0.6" />
          {/* Right Leg */}
          <path d="M 144 250 L 168 250 L 172 432 L 148 432 Z" fill="url(#fajarTrousers)" stroke="#334155" strokeWidth="0.8" />
          <line x1="158" y1="260" x2="160" y2="430" stroke="#020617" strokeWidth="1.2" opacity="0.6" />
        </g>

        {/* =============================================================== */}
        {/* TORSO: CRISP WHITE SHIRT, TIE & SMART PROCTOR VEST               */}
        {/* =============================================================== */}
        <g id="fajarTorso">
          {/* Shirt Body */}
          <path d="M 102 136 Q 140 124 178 136 L 172 254 Q 140 258 108 254 Z" fill="url(#fajarShirt)" />

          {/* Smart Technical Proctor Vest */}
          <path d="M 106 142 L 126 142 L 136 220 L 128 252 L 108 252 Z" fill="url(#fajarVest)" stroke="#334155" strokeWidth="0.8" />
          <path d="M 174 142 L 154 142 L 144 220 L 152 252 L 172 252 Z" fill="url(#fajarVest)" stroke="#334155" strokeWidth="0.8" />

          {/* Tie (Blue Satin) */}
          <polygon points="137,138 143,138 144,206 140,214 136,206" fill="url(#fajarTie)" stroke="#075985" strokeWidth="0.5" />
          {/* Tie Knot */}
          <polygon points="136,134 144,134 142,140 138,140" fill="#0369a1" />

          {/* Collar Fold */}
          <polygon points="126,132 138,142 134,146 122,136" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
          <polygon points="154,132 142,142 146,146 158,136" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />

          {/* Lanyard Proktor IT CBT (Hanging down neck) */}
          <path d="M 132 136 L 138 184 L 142 184 L 148 136" fill="none" stroke="url(#proctorLanyard)" strokeWidth="3" strokeLinecap="round" />
          {/* ID Card Holder */}
          <g transform="translate(132, 184)">
            <rect x="5.5" y="-3" width="5" height="4" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.6" />
            <rect x="0" y="1" width="16" height="24" rx="2" fill="#ffffff" stroke="#f59e0b" strokeWidth="1" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.4))" />
            <rect x="0" y="1" width="16" height="6" rx="1" fill="#d97706" />
            <text x="8" y="5.5" textAnchor="middle" fill="#ffffff" fontSize="3" fontWeight="900" fontFamily="sans-serif">PROKTOR</text>
            <rect x="2" y="8" width="6" height="7" rx="0.8" fill="#1e293b" />
            <line x1="9" y1="10" x2="14" y2="10" stroke="#0f172a" strokeWidth="0.8" />
            <line x1="9" y1="13" x2="14" y2="13" stroke="#64748b" strokeWidth="0.6" />
            <text x="8" y="22" textAnchor="middle" fill="#d97706" fontSize="2.8" fontWeight="bold" fontFamily="sans-serif">IT SERVER</text>
          </g>

          {/* Name Tag on right chest */}
          <g transform="translate(152, 160)">
            <rect x="0" y="0" width="16" height="5" rx="1" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.8" />
            <text x="8" y="3.6" textAnchor="middle" fill="#38bdf8" fontSize="2.6" fontWeight="bold" fontFamily="sans-serif">FAJAR (PROKTOR)</text>
          </g>
        </g>

        {/* =============================================================== */}
        {/* ARMS & GESTURES (Pointing / Welcome / Tablet / Clasped)          */}
        {/* =============================================================== */}
        {isPointing ? (
          <g id="fajarPointingPose">
            {/* Left Arm at side */}
            <g transform="translate(102, 140)">
              <path d="M 0 0 Q -8 40 -6 84 L 6 84 Q 4 40 14 0 Z" fill="url(#fajarShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
              {/* Hand */}
              <ellipse cx="-1" cy="88" rx="5" ry="6.5" fill="url(#fajarSkinBase)" />
            </g>
            {/* Right Arm: Raised & pointing */}
            <g transform="translate(176, 140)">
              <path d="M 0 0 Q 18 16 38 24 L 40 16 Q 18 8 10 -4 Z" fill="url(#fajarShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
              <path d="M 38 24 Q 56 20 74 8 L 72 0 Q 54 12 40 16 Z" fill="url(#fajarShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
              <g transform="translate(74, 4)">
                <ellipse cx="0" cy="0" rx="4" ry="4" fill="url(#fajarSkinBase)" />
                <path d="M 8 -2 L 18 -5 Q 20 -5 18 -2 L 9 0 Z" fill="url(#fajarSkinBase)" stroke="#bf8963" strokeWidth="0.6" />
                <path d="M 6 1 Q 10 2 8 5 Q 5 6 4 3 Z" fill="url(#fajarSkinBase)" />
                <circle cx="21" cy="-4" r="3.5" fill="#38bdf8" opacity="0.8" className="animate-ping" />
                <circle cx="21" cy="-4" r="2" fill="#ffffff" />
              </g>
            </g>
          </g>
        ) : isWelcome ? (
          <g id="fajarWelcomePose">
            <g transform="translate(102, 140)">
              <path d="M 0 0 Q -20 22 -30 48 L -22 52 Q -12 26 8 0 Z" fill="url(#fajarShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
              <ellipse cx="-28" cy="52" rx="5.5" ry="6.5" fill="url(#fajarSkinBase)" transform="rotate(25)" />
            </g>
            <g transform="translate(176, 140)">
              <path d="M 0 0 Q 20 22 30 48 L 22 52 Q 12 26 -8 0 Z" fill="url(#fajarShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
              <ellipse cx="28" cy="52" rx="5.5" ry="6.5" fill="url(#fajarSkinBase)" transform="rotate(-25)" />
            </g>
          </g>
        ) : isTablet ? (
          <g id="fajarTabletPose">
            <g transform="translate(110, 146)">
              <path d="M 0 0 Q 6 36 20 56 L 28 50 Q 14 32 8 0 Z" fill="url(#fajarShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
            </g>
            <g transform="translate(168, 146)">
              <path d="M 0 0 Q -6 36 -20 56 L -28 50 Q -14 32 -8 0 Z" fill="url(#fajarShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
            </g>
            {/* IT Console Tablet */}
            <g transform="translate(122, 192)">
              <rect x="0" y="0" width="36" height="24" rx="2.5" fill="#090d16" stroke="#f59e0b" strokeWidth="1.2" filter="drop-shadow(0 4px 10px rgba(245,158,11,0.4))" />
              <rect x="2" y="2" width="32" height="20" rx="1.5" fill="#0f172a" />
              <text x="18" y="9" textAnchor="middle" fill="#38bdf8" fontSize="3.6" fontWeight="bold" fontFamily="monospace">PROCTOR OPS</text>
              <rect x="4" y="12" width="20" height="2" rx="0.5" fill="#22c55e" />
              <text x="18" y="18" textAnchor="middle" fill="#ffffff" fontSize="3.2" fontWeight="bold">SERVER OK: 100%</text>
            </g>
          </g>
        ) : (
          <g id="fajarClaspedPose">
            <g transform="translate(106, 140)">
              <path d="M 0 0 Q 14 34 28 58 L 36 52 Q 22 30 10 0 Z" fill="url(#fajarShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
            </g>
            <g transform="translate(172, 140)">
              <path d="M 0 0 Q -14 34 -28 58 L -36 52 Q -22 30 -10 0 Z" fill="url(#fajarShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
            </g>
            <g transform="translate(140, 198)">
              <ellipse cx="0" cy="0" rx="9" ry="6.5" fill="url(#fajarSkinBase)" />
            </g>
          </g>
        )}

        {/* =============================================================== */}
        {/* NECK & ADAMS APPLE                                               */}
        {/* =============================================================== */}
        <g id="fajarNeck">
          <path d="M 132 110 L 148 110 L 146 134 L 134 134 Z" fill="url(#fajarNeckShadow)" />
          {/* Adam's apple shadow */}
          <polygon points="140,122 138,126 142,126" fill="#7a4b2e" opacity="0.6" />
        </g>

        {/* =============================================================== */}
        {/* HEAD & MALE FACE (90% HUMAN REALISTIC)                           */}
        {/* =============================================================== */}
        <g id="fajarHead">
          {/* Hair Base */}
          <path
            d="M 120 62
               C 114 42 126 32 140 32
               C 154 32 166 42 160 62
               C 164 74 162 88 158 92
               L 158 76
               C 156 64 150 56 140 56
               C 130 56 124 64 122 76
               L 122 92
               C 118 88 116 74 120 62 Z"
            fill="url(#fajarHairBase)"
          />
          {/* Hair Sheen */}
          <path d="M 126 44 Q 140 38 154 44" stroke="url(#fajarHairSheen)" strokeWidth="3" strokeLinecap="round" fill="none" />

          {/* Realistic Masculine Face Shape (Square Jawline) */}
          <path
            d="M 123 66
               C 121 78 122 92 126 102
               C 130 110 137 116 140 116
               C 143 116 150 110 154 102
               C 158 92 159 78 157 66
               Q 140 64 123 66 Z"
            fill="url(#fajarSkinBase)"
            stroke="#bf8963"
            strokeWidth="0.8"
          />

          {/* Facial Contour Shading */}
          <path
            d="M 123 66
               C 121 78 122 92 126 102
               C 130 110 137 116 140 116
               C 143 116 150 110 154 102
               C 158 92 159 78 157 66
               Q 140 64 123 66 Z"
            fill="url(#fajarFaceContour)"
          />

          {/* Sideburns */}
          <polygon points="122,68 124,78 121,79 120,70" fill="#1e1b18" />
          <polygon points="158,68 156,78 159,79 160,70" fill="#1e1b18" />

          {/* Ears */}
          <ellipse cx="120" cy="82" rx="3" ry="6.5" fill="url(#fajarSkinBase)" />
          <ellipse cx="160" cy="82" rx="3" ry="6.5" fill="url(#fajarSkinBase)" />

          {/* ------------------------------------------------------------- */}
          {/* EYEBROWS: STRONG, MASCULINE & NATURAL ARCH                     */}
          {/* ------------------------------------------------------------- */}
          <g id="fajarEyebrows">
            <path d="M 124 72 Q 131 69 137 71" stroke="#120f0d" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path d="M 156 72 Q 149 69 143 71" stroke="#120f0d" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </g>

          {/* ------------------------------------------------------------- */}
          {/* EYES: FOCUSED, PROFESSIONAL, WITH REALISTIC BLINK             */}
          {/* ------------------------------------------------------------- */}
          <g id="fajarEyes">
            {/* Left Eye */}
            <g transform="translate(131, 78)">
              <g style={{ transformOrigin: '0px 0px', transform: eyeBlink ? 'scaleY(0.08)' : 'scaleY(1)' }}>
                <path d="M -6 0 Q 0 -4 6 0 Q 0 4 -6 0 Z" fill="#ffffff" stroke="#9a6745" strokeWidth="0.5" />
                <circle cx="0.5" cy="0" r="3" fill="url(#fajarIris)" />
                <circle cx="0.5" cy="0" r="1.3" fill="#09090b" />
                <circle cx="-0.3" cy="-1" r="0.8" fill="#ffffff" />
                <path d="M -7 -0.5 Q 0 -4.5 7 -0.5" stroke="#1c1917" strokeWidth="1.3" strokeLinecap="round" fill="none" />
              </g>
            </g>

            {/* Right Eye */}
            <g transform="translate(149, 78)">
              <g style={{ transformOrigin: '0px 0px', transform: eyeBlink ? 'scaleY(0.08)' : 'scaleY(1)' }}>
                <path d="M -6 0 Q 0 -4 6 0 Q 0 4 -6 0 Z" fill="#ffffff" stroke="#9a6745" strokeWidth="0.5" />
                <circle cx="-0.5" cy="0" r="3" fill="url(#fajarIris)" />
                <circle cx="-0.5" cy="0" r="1.3" fill="#09090b" />
                <circle cx="-1.3" cy="-1" r="0.8" fill="#ffffff" />
                <path d="M -7 -0.5 Q 0 -4.5 7 -0.5" stroke="#1c1917" strokeWidth="1.3" strokeLinecap="round" fill="none" />
              </g>
            </g>
          </g>

          {/* ------------------------------------------------------------- */}
          {/* NOSE: STRAIGHT MASCULINE NOSE BRIDGE                           */}
          {/* ------------------------------------------------------------- */}
          <g id="fajarNose">
            <path d="M 140 74 L 140 92 Q 138 95 136 96 L 144 96 Q 142 95 140 92" stroke="#9e6945" strokeWidth="0.7" fill="none" opacity="0.8" />
            <ellipse cx="140" cy="95.5" rx="2.4" ry="1.2" fill="#ab7550" opacity="0.75" />
          </g>

          {/* ------------------------------------------------------------- */}
          {/* MOUTH & LIPS: NATURAL MALE LIPS & SPEECH SYNC                 */}
          {/* ------------------------------------------------------------- */}
          <g id="fajarLips" transform="translate(140, 105)">
            {isSpeaking && mouthOpen ? (
              <g>
                <ellipse cx="0" cy="0" rx="4.6" ry="3.2" fill="#881337" />
                <rect x="-3" y="-2.2" width="6" height="1.8" rx="0.5" fill="#ffffff" />
                <ellipse cx="0" cy="1.4" rx="2.4" ry="1" fill="#f43f5e" />
                <path d="M -5.2 0 Q 0 -2.8 5.2 0 Q 0 3.2 -5.2 0 Z" fill="none" stroke="#9f1239" strokeWidth="0.8" />
              </g>
            ) : (
              <g>
                <path d="M -5 -0.4 Q 0 -2 5 -0.4 Q 0 2 -5 -0.4 Z" fill="#be123c" opacity="0.85" />
                <path d="M -5.2 -0.5 Q 0 0.6 5.2 -0.5" stroke="#881337" strokeWidth="0.8" fill="none" />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};
