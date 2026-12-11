import React from 'react';

export interface StudentRianPresenterProps {
  isSpeaking: boolean;
  eyeBlink: boolean;
  mouthOpen: boolean;
  activePose?: 'welcome' | 'pointing' | 'clasped' | 'tablet' | 'auto';
  schoolName?: string;
  enableBreath?: boolean;
}

/**
 * AI Digital Human Presenter — Rian (Siswa SMP Teladan & Pemandu Sebaya CBT)
 * Karakter Pemandu Ujian Virtual Siswa SMP Putra 90% fotorealistik,
 * mengenakan seragam resmi SMP Indonesia (kemeja putih berkerah, dasi SMP biru tua, badge OSIS SMP, celana biru dongker),
 * potongan rambut sopan rapi, anatomi proporsional tubuh manusia nyata,
 * kedipan mata alami, sinkronisasi gerak bibir, dan gestur pemandu yang bersahabat.
 */
export const StudentRianPresenter: React.FC<StudentRianPresenterProps> = ({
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
    <g className="student-rian-presenter-root">
      <defs>
        {/* ================================================================= */}
        {/* 1. REALISTIC TEEN SKIN TONE                                       */}
        {/* ================================================================= */}
        <linearGradient id="rianSkinBase" x1="25%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#fee9dc" />
          <stop offset="40%" stopColor="#f7d4c0" />
          <stop offset="80%" stopColor="#e3b49a" />
          <stop offset="100%" stopColor="#c9977c" />
        </linearGradient>

        <radialGradient id="rianFaceContour" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#fff8f3" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#f7d4c0" stopOpacity="0.3" />
          <stop offset="88%" stopColor="#cf9e82" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#a77255" stopOpacity="0.95" />
        </radialGradient>

        <linearGradient id="rianNeckShadow" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#8d593c" />
          <stop offset="45%" stopColor="#b47d5e" />
          <stop offset="100%" stopColor="#eec3aa" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 2. TEEN SHORT TIDY BLACK HAIR                                     */}
        {/* ================================================================= */}
        <linearGradient id="rianHairBase" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e1814" />
          <stop offset="60%" stopColor="#100d0a" />
          <stop offset="100%" stopColor="#050403" />
        </linearGradient>

        <linearGradient id="rianHairSheen" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#453428" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#8a6e59" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#453428" stopOpacity="0.2" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 3. SMP UNIFORM (WHITE SHIRT & INDONESIAN NAVY BLUE TROUSERS)      */}
        {/* ================================================================= */}
        <linearGradient id="rianWhiteShirt" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#f1f5f9" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>

        <linearGradient id="rianSmpNavy" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="45%" stopColor="#172554" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        {/* 4. REALISTIC TEEN IRIS */}
        <radialGradient id="rianIris" cx="42%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#181411" />
          <stop offset="40%" stopColor="#2c221a" />
          <stop offset="75%" stopColor="#4a3b2f" />
          <stop offset="95%" stopColor="#181411" />
        </radialGradient>

        {/* 5. HOLOGRAM STAGE */}
        <radialGradient id="rianStageGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#1d4ed8" stopOpacity="0.4" />
          <stop offset="80%" stopColor="#1e3a8a" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* HOLOGRAM STAGE */}
      <g transform="translate(140, 452)">
        <ellipse cx="0" cy="0" rx="80" ry="14" fill="url(#rianStageGlow)" />
        <ellipse cx="0" cy="0" rx="86" ry="15" fill="none" stroke="#60a5fa" strokeWidth="1.2" strokeDasharray="6 4" opacity="0.75">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="18s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="0" cy="0" rx="38" ry="6" fill="#020617" opacity="0.8" />
      </g>

      {/* MAIN BODY RIG */}
      <g
        className="rian-fullbody"
        style={{
          transformOrigin: '140px 450px',
          animation: enableBreath ? 'rianBreath 3.9s ease-in-out infinite' : 'none',
        }}
      >
        <style>{`
          @keyframes rianBreath {
            0%, 100% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-3.4px) scale(1.005); }
          }
        `}</style>

        {/* FEET & SCHOOL SNEAKERS */}
        <g id="rianFeet">
          <g transform="translate(118, 428)">
            <ellipse cx="0" cy="18" rx="12" ry="6" fill="#090d16" />
            <path d="M-10 12 L-10 19 Q0 23 10 19 L10 12 Q0 15 -10 12 Z" fill="#020617" />
            <path d="M-10 18 Q0 21 10 18" stroke="#ffffff" strokeWidth="1.6" fill="none" />
          </g>
          <g transform="translate(162, 428)">
            <ellipse cx="0" cy="18" rx="12" ry="6" fill="#090d16" />
            <path d="M-10 12 L-10 19 Q0 23 10 19 L10 12 Q0 15 -10 12 Z" fill="#020617" />
            <path d="M-10 18 Q0 21 10 18" stroke="#ffffff" strokeWidth="1.6" fill="none" />
          </g>
        </g>

        {/* LEGS: INDONESIAN SMP LONG NAVY TROUSERS */}
        <g id="rianTrousers">
          {/* Left Leg */}
          <path d="M 112 248 L 136 248 L 132 432 L 108 432 Z" fill="url(#rianSmpNavy)" stroke="#1e3a8a" strokeWidth="0.8" />
          <line x1="122" y1="255" x2="120" y2="430" stroke="#0f172a" strokeWidth="1.2" opacity="0.6" />
          {/* Right Leg */}
          <path d="M 144 248 L 168 248 L 172 432 L 148 432 Z" fill="url(#rianSmpNavy)" stroke="#1e3a8a" strokeWidth="0.8" />
          <line x1="158" y1="255" x2="160" y2="430" stroke="#0f172a" strokeWidth="1.2" opacity="0.6" />
          {/* School Belt */}
          <rect x="110" y="244" width="60" height="6" rx="1" fill="#0f172a" />
          <rect x="136" y="243" width="8" height="8" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.8" />
        </g>

        {/* TORSO: CRISP WHITE SHIRT WITH TIE & OSIS SMP EMBLEM */}
        <g id="rianTorso">
          <path d="M 104 136 Q 140 126 176 136 L 170 248 Q 140 252 110 248 Z" fill="url(#rianWhiteShirt)" stroke="#cbd5e1" strokeWidth="0.8" />

          {/* SMP Navy Blue Tie */}
          <polygon points="137,138 143,138 144,198 140,205 136,198" fill="url(#rianSmpNavy)" stroke="#1e3a8a" strokeWidth="0.5" />
          <polygon points="136,134 144,134 142,140 138,140" fill="#172554" />

          {/* Shirt Collars */}
          <polygon points="124,132 138,142 134,146 120,136" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.6" />
          <polygon points="156,132 142,142 146,146 160,136" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.6" />

          {/* OSIS SMP Badge on Left Pocket */}
          <g transform="translate(120, 164)">
            <rect x="0" y="0" width="12" height="15" rx="1" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.6" />
            <rect x="2" y="3" width="8" height="9" rx="0.5" fill="#1e3a8a" />
            <text x="6" y="8" textAnchor="middle" fill="#ffffff" fontSize="2.8" fontWeight="bold">SMP</text>
            <text x="6" y="11" textAnchor="middle" fill="#fde047" fontSize="2" fontWeight="bold">OSIS</text>
          </g>

          {/* Name Tag on Right Chest */}
          <g transform="translate(150, 164)">
            <rect x="0" y="0" width="16" height="5" rx="0.8" fill="#ffffff" stroke="#0f172a" strokeWidth="0.6" />
            <text x="8" y="3.6" textAnchor="middle" fill="#0f172a" fontSize="2.8" fontWeight="bold">RIAN (SMP)</text>
          </g>
        </g>

        {/* ARMS & GESTURES */}
        {isPointing ? (
          <g id="rianPointingPose">
            <g transform="translate(104, 140)">
              <path d="M 0 0 Q -8 40 -6 84 L 6 84 Q 4 40 14 0 Z" fill="url(#rianWhiteShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
              <ellipse cx="-1" cy="88" rx="5" ry="6.5" fill="url(#rianSkinBase)" />
            </g>
            <g transform="translate(174, 140)">
              <path d="M 0 0 Q 18 16 38 24 L 40 16 Q 18 8 10 -4 Z" fill="url(#rianWhiteShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
              <path d="M 38 24 Q 56 20 74 8 L 72 0 Q 54 12 40 16 Z" fill="url(#rianWhiteShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
              <g transform="translate(74, 4)">
                <ellipse cx="0" cy="0" rx="4" ry="4" fill="url(#rianSkinBase)" />
                <path d="M 8 -2 L 18 -5 Q 20 -5 18 -2 L 9 0 Z" fill="url(#rianSkinBase)" stroke="#c9977c" strokeWidth="0.6" />
                <path d="M 6 1 Q 10 2 8 5 Q 5 6 4 3 Z" fill="url(#rianSkinBase)" />
                <circle cx="21" cy="-4" r="3.5" fill="#60a5fa" opacity="0.8" className="animate-ping" />
                <circle cx="21" cy="-4" r="2" fill="#ffffff" />
              </g>
            </g>
          </g>
        ) : isWelcome ? (
          <g id="rianWelcomePose">
            <g transform="translate(104, 140)">
              <path d="M 0 0 Q -20 22 -30 48 L -22 52 Q -12 26 8 0 Z" fill="url(#rianWhiteShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
              <ellipse cx="-28" cy="52" rx="5.5" ry="6.5" fill="url(#rianSkinBase)" transform="rotate(25)" />
            </g>
            <g transform="translate(174, 140)">
              <path d="M 0 0 Q 20 22 30 48 L 22 52 Q 12 26 -8 0 Z" fill="url(#rianWhiteShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
              <ellipse cx="28" cy="52" rx="5.5" ry="6.5" fill="url(#rianSkinBase)" transform="rotate(-25)" />
            </g>
          </g>
        ) : isTablet ? (
          <g id="rianTabletPose">
            <g transform="translate(110, 146)">
              <path d="M 0 0 Q 6 36 20 56 L 28 50 Q 14 32 8 0 Z" fill="url(#rianWhiteShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
            </g>
            <g transform="translate(168, 146)">
              <path d="M 0 0 Q -6 36 -20 56 L -28 50 Q -14 32 -8 0 Z" fill="url(#rianWhiteShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
            </g>
            <g transform="translate(122, 192)">
              <rect x="0" y="0" width="36" height="24" rx="2.5" fill="#0f172a" stroke="#3b82f6" strokeWidth="1.2" />
              <rect x="2" y="2" width="32" height="20" rx="1.5" fill="#1e3a8a" />
              <text x="18" y="9" textAnchor="middle" fill="#ffffff" fontSize="3.6" fontWeight="bold">LEMBAR CBT</text>
              <rect x="4" y="12" width="20" height="2" rx="0.5" fill="#93c5fd" />
              <text x="18" y="18" textAnchor="middle" fill="#fde047" fontSize="3.2" fontWeight="bold">SOAL AKTIF</text>
            </g>
          </g>
        ) : (
          <g id="rianClaspedPose">
            <g transform="translate(108, 140)">
              <path d="M 0 0 Q 14 34 28 58 L 36 52 Q 22 30 10 0 Z" fill="url(#rianWhiteShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
            </g>
            <g transform="translate(170, 140)">
              <path d="M 0 0 Q -14 34 -28 58 L -36 52 Q -22 30 -10 0 Z" fill="url(#rianWhiteShirt)" stroke="#cbd5e1" strokeWidth="0.8" />
            </g>
            <g transform="translate(140, 198)">
              <ellipse cx="0" cy="0" rx="9" ry="6.5" fill="url(#rianSkinBase)" />
            </g>
          </g>
        )}

        {/* NECK */}
        <g id="rianNeck">
          <path d="M 133 110 L 147 110 L 145 134 L 135 134 Z" fill="url(#rianNeckShadow)" />
        </g>

        {/* HEAD & YOUTHFUL REALISTIC TEEN FACE */}
        <g id="rianHead">
          {/* Hair Base */}
          <path
            d="M 121 64
               C 116 44 126 34 140 34
               C 154 34 164 44 159 64
               C 163 76 161 88 157 90
               L 157 76
               C 155 64 150 58 140 58
               C 130 58 125 64 123 76
               L 123 90
               C 119 88 117 76 121 64 Z"
            fill="url(#rianHairBase)"
          />
          <path d="M 126 44 Q 140 40 154 44" stroke="url(#rianHairSheen)" strokeWidth="2.8" strokeLinecap="round" fill="none" />

          {/* Face Oval */}
          <path
            d="M 123 66
               C 121 78 122 92 126 102
               C 131 110 138 115 140 115
               C 142 115 149 110 154 102
               C 158 92 159 78 157 66
               Q 140 64 123 66 Z"
            fill="url(#rianSkinBase)"
            stroke="#c9977c"
            strokeWidth="0.8"
          />
          <path
            d="M 123 66
               C 121 78 122 92 126 102
               C 131 110 138 115 140 115
               C 142 115 149 110 154 102
               C 158 92 159 78 157 66
               Q 140 64 123 66 Z"
            fill="url(#rianFaceContour)"
          />

          {/* Ears */}
          <ellipse cx="120" cy="82" rx="3" ry="6.5" fill="url(#rianSkinBase)" />
          <ellipse cx="160" cy="82" rx="3" ry="6.5" fill="url(#rianSkinBase)" />

          {/* Eyebrows */}
          <g id="rianEyebrows">
            <path d="M 124 72 Q 131 69 137 71" stroke="#181411" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M 156 72 Q 149 69 143 71" stroke="#181411" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>

          {/* Eyes */}
          <g id="rianEyes">
            <g transform="translate(131, 78)">
              <g style={{ transformOrigin: '0px 0px', transform: eyeBlink ? 'scaleY(0.08)' : 'scaleY(1)' }}>
                <path d="M -6 0 Q 0 -4 6 0 Q 0 4 -6 0 Z" fill="#ffffff" stroke="#a77255" strokeWidth="0.5" />
                <circle cx="0.5" cy="0" r="3" fill="url(#rianIris)" />
                <circle cx="0.5" cy="0" r="1.3" fill="#09090b" />
                <circle cx="-0.3" cy="-1" r="0.8" fill="#ffffff" />
                <path d="M -7 -0.5 Q 0 -4.5 7 -0.5" stroke="#1c1917" strokeWidth="1.2" strokeLinecap="round" fill="none" />
              </g>
            </g>
            <g transform="translate(149, 78)">
              <g style={{ transformOrigin: '0px 0px', transform: eyeBlink ? 'scaleY(0.08)' : 'scaleY(1)' }}>
                <path d="M -6 0 Q 0 -4 6 0 Q 0 4 -6 0 Z" fill="#ffffff" stroke="#a77255" strokeWidth="0.5" />
                <circle cx="-0.5" cy="0" r="3" fill="url(#rianIris)" />
                <circle cx="-0.5" cy="0" r="1.3" fill="#09090b" />
                <circle cx="-1.3" cy="-1" r="0.8" fill="#ffffff" />
                <path d="M -7 -0.5 Q 0 -4.5 7 -0.5" stroke="#1c1917" strokeWidth="1.2" strokeLinecap="round" fill="none" />
              </g>
            </g>
          </g>

          {/* Nose */}
          <g id="rianNose">
            <path d="M 140 74 L 140 92 Q 138 95 137 96 L 143 96 Q 142 95 140 92" stroke="#b47d5e" strokeWidth="0.6" fill="none" opacity="0.8" />
            <ellipse cx="140" cy="95.5" rx="2.2" ry="1" fill="#c9977c" opacity="0.75" />
          </g>

          {/* Mouth & Lips */}
          <g id="rianLips" transform="translate(140, 105)">
            {isSpeaking && mouthOpen ? (
              <g>
                <ellipse cx="0" cy="0" rx="4.4" ry="3" fill="#9f1239" />
                <rect x="-3" y="-2" width="6" height="1.6" rx="0.5" fill="#ffffff" />
                <ellipse cx="0" cy="1.3" rx="2.2" ry="1" fill="#fb7185" />
                <path d="M -5 0 Q 0 -2.6 5 0 Q 0 3 -5 0 Z" fill="none" stroke="#be123c" strokeWidth="0.8" />
              </g>
            ) : (
              <g>
                <path d="M -4.8 -0.4 Q 0 -1.8 4.8 -0.4 Q 0 1.8 -4.8 -0.4 Z" fill="#e11d48" opacity="0.85" />
                <path d="M -5 -0.5 Q 0 0.6 5 -0.5" stroke="#9f1239" strokeWidth="0.8" fill="none" />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};
