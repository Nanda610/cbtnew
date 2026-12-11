import React from 'react';

export interface RealisticAiHumanPresenterProps {
  isSpeaking: boolean;
  eyeBlink: boolean;
  mouthOpen: boolean;
  activePose?: 'welcome' | 'pointing' | 'clasped' | 'auto';
  schoolName?: string;
  enableBreath?: boolean;
}

/**
 * Custom Anime Cosplay Avatar (Aoi-Chan) modeled after the uploaded cosplay reference photo "Depan.png":
 * - Long brown straight hair with bangs framing the face and characteristic blue hair ribbon bow clip on the left.
 * - Classic Japanese school sailor uniform (Seifuku) with dark blue sailor collar and white blouse.
 * - Natural animated facial expressions, realistic eye blinks, and speech-synced lip movements.
 */
export const RealisticAiHumanPresenter: React.FC<RealisticAiHumanPresenterProps> = ({
  isSpeaking,
  eyeBlink,
  mouthOpen,
  activePose = 'auto',
  schoolName = 'SMP Negeri',
  enableBreath = true,
}) => {
  const isPointing = activePose === 'pointing' || activePose === 'auto';

  return (
    <g className="anime-cosplay-avatar-root">
      <defs>
        {/* ================================================================= */}
        {/* SKIN GRADIENT & BLUSH                                             */}
        {/* ================================================================= */}
        <linearGradient id="cosplaySkin" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#ffede5" />
          <stop offset="50%" stopColor="#fcdcd0" />
          <stop offset="100%" stopColor="#f0bda8" />
        </linearGradient>

        <radialGradient id="cosplayBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#fb7185" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#fcdcd0" stopOpacity="0" />
        </radialGradient>

        {/* ================================================================= */}
        {/* BROWN HAIR GRADIENT & BLUE RIBBON BOW                             */}
        {/* ================================================================= */}
        <linearGradient id="cosplayHair" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#3d2314" />
          <stop offset="40%" stopColor="#5c3621" />
          <stop offset="80%" stopColor="#2c180e" />
          <stop offset="100%" stopColor="#1a0f08" />
        </linearGradient>

        <linearGradient id="cosplayRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>

        {/* ================================================================= */}
        {/* ANIME LARGE EYES & LIPS                                           */}
        {/* ================================================================= */}
        <radialGradient id="cosplayIris" cx="45%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#3b2219" />
          <stop offset="35%" stopColor="#5c3323" />
          <stop offset="70%" stopColor="#854d33" />
          <stop offset="90%" stopColor="#422416" />
          <stop offset="100%" stopColor="#1a0f08" />
        </radialGradient>

        <linearGradient id="cosplayLips" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#e11d48" />
        </linearGradient>

        {/* ================================================================= */}
        {/* SAILOR UNIFORM (SEIFUKU) COLORS                                   */}
        {/* ================================================================= */}
        <linearGradient id="cosplayCollar" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="60%" stopColor="#1e40af" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
      </defs>

      {/* Hologram Stage Ambient Glow */}
      <ellipse cx="140" cy="180" rx="90" ry="130" fill="#38bdf8" opacity="0.15" />
      <ellipse cx="140" cy="460" rx="85" ry="16" fill="#38bdf8" opacity="0.4" />

      {/* =================================================================== */}
      {/* 1. ANIMATED BODY (BREATHING & POSE)                                 */}
      {/* =================================================================== */}
      <g
        style={{
          transformOrigin: '140px 455px',
          animation: enableBreath ? 'aiHumanBreathing 3.6s ease-in-out infinite' : 'none',
        }}
      >
        {/* Pleated Navy Skirt & Knee High Socks */}
        <g className="cosplay-lower">
          {/* White Socks & Shoes */}
          <path d="M115 400 L 115 450 L 127 450 L 127 400 Z" fill="#f8fafc" />
          <path d="M153 400 L 153 450 L 165 450 L 165 400 Z" fill="#f8fafc" />
          <ellipse cx="121" cy="452" rx="7" ry="3.5" fill="#382219" />
          <ellipse cx="159" cy="452" rx="7" ry="3.5" fill="#382219" />

          {/* Navy Skirt */}
          <path
            d="M102 300 C 110 295, 170 295, 178 300 C 185 340, 192 395, 190 405 C 170 410, 110 410, 90 405 C 88 395, 95 340, 102 300 Z"
            fill="#1e3a8a"
          />
        </g>

        {/* Sailor Uniform Top & Clasped Hands */}
        <g className="cosplay-torso">
          {/* White Sailor Shirt */}
          <path d="M115 155 L 165 155 L 175 300 L 105 300 Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />

          {/* Dark Blue Sailor Collar */}
          <path d="M105 155 L 175 155 L 195 210 L 140 220 L 85 210 Z" fill="url(#cosplayCollar)" />
          {/* White Sailor Collar Stripe Accents */}
          <path d="M112 165 L 168 165 L 182 205 L 140 212 L 98 205 Z" fill="none" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M115 170 L 165 170 L 177 200 L 140 206 L 103 200 Z" fill="none" stroke="#ffffff" strokeWidth="1" />

          {/* Sailor Blue Ribbon / Bow Tie at Chest */}
          <g transform="translate(140, 215)">
            <circle cx="0" cy="0" r="6" fill="#1d4ed8" />
            <path d="M-5 -2 C -18 -12, -22 8, -3 4 Z" fill="url(#cosplayRibbon)" />
            <path d="M5 -2 C 18 -12, 22 8, 3 4 Z" fill="url(#cosplayRibbon)" />
            <path d="M-3 4 C -6 20, -2 28, 0 32 C 2 28, 6 20, 3 4 Z" fill="url(#cosplayRibbon)" />
          </g>

          {/* Arms Clasped Together in Front (As in reference image) */}
          <g className="cosplay-arms-clasped">
            <path
              d="M105 160 C 95 210, 105 260, 122 280 C 130 288, 140 290, 145 285 C 135 270, 122 240, 120 180 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="0.8"
            />
            <path
              d="M175 160 C 185 210, 175 260, 158 280 C 150 288, 140 290, 135 285 C 145 270, 158 240, 160 180 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="0.8"
            />
            {/* Clasped Hands at Center */}
            <ellipse cx="140" cy="285" rx="14" ry="7" fill="url(#cosplaySkin)" stroke="#d59984" strokeWidth="0.8" />
          </g>
        </g>

        {/* =================================================================== */}
        {/* 2. ANIME FACE & HEAD (AOI-CHAN)                                    */}
        {/* =================================================================== */}
        <g className="cosplay-head">
          {/* Neck */}
          <path d="M130 135 C 130 150, 150 150, 150 135 Z" fill="#fcdcd0" />

          {/* Back Hair Volume */}
          <path
            d="M100 85 C 90 50, 190 50, 180 85 C 192 140, 195 210, 185 240 C 170 210, 160 160, 155 140 C 125 140, 120 160, 105 240 C 95 210, 88 140, 100 85 Z"
            fill="url(#cosplayHair)"
          />

          {/* Face Base */}
          <path
            d="M116 95 C 112 68, 168 68, 164 95 C 168 125, 158 152, 140 158 C 122 152, 112 125, 116 95 Z"
            fill="url(#cosplaySkin)"
            stroke="#d59984"
            strokeWidth="0.6"
          />

          {/* Cheeks Blush */}
          <ellipse cx="126" cy="120" rx="9" ry="5" fill="url(#cosplayBlush)" />
          <ellipse cx="154" cy="120" rx="9" ry="5" fill="url(#cosplayBlush)" />

          {/* Ears */}
          <path d="M115 105 Q 110 112 116 120" stroke="#d59984" strokeWidth="2" fill="none" />
          <path d="M165 105 Q 170 112 164 120" stroke="#d59984" strokeWidth="2" fill="none" />

          {/* =============================================================== */}
          {/* ANIME EYES (EXPRESSIVE, LARGE, GLINTING)                         */}
          {/* =============================================================== */}
          <g className="cosplay-eyes">
            {eyeBlink ? (
              // Blink (Curved closed eyelid lashes)
              <g>
                <path d="M123 112 Q 130 116 137 112" stroke="#1a0f08" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <path d="M143 112 Q 150 116 157 112" stroke="#1a0f08" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </g>
            ) : (
              <g>
                {/* Left Eye */}
                <path
                  d="M122 108 C 120 98, 138 98, 138 108 C 138 118, 120 118, 122 108 Z"
                  fill="#ffffff"
                  stroke="#1a0f08"
                  strokeWidth="1.5"
                />
                <ellipse cx="130" cy="108" rx="5" ry="6.5" fill="url(#cosplayIris)" />
                <ellipse cx="130" cy="108" rx="2.5" ry="3.5" fill="#050302" />
                {/* Anime Sparkle Highlights */}
                <circle cx="128" cy="105" rx="2" ry="2.5" fill="#ffffff" />
                <circle cx="132" cy="111" r="1" fill="#ffffff" />
                {/* Upper Eyelash / Eyelid Line */}
                <path d="M121 106 Q 130 98 139 106" stroke="#1a0f08" strokeWidth="2.5" strokeLinecap="round" fill="none" />

                {/* Right Eye */}
                <path
                  d="M142 108 C 140 98, 158 98, 158 108 C 158 118, 140 118, 142 108 Z"
                  fill="#ffffff"
                  stroke="#1a0f08"
                  strokeWidth="1.5"
                />
                <ellipse cx="150" cy="108" rx="5" ry="6.5" fill="url(#cosplayIris)" />
                <ellipse cx="150" cy="108" rx="2.5" ry="3.5" fill="#050302" />
                {/* Anime Sparkle Highlights */}
                <circle cx="148" cy="105" rx="2" ry="2.5" fill="#ffffff" />
                <circle cx="152" cy="111" r="1" fill="#ffffff" />
                {/* Upper Eyelash / Eyelid Line */}
                <path d="M141 106 Q 150 98 159 106" stroke="#1a0f08" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </g>
            )}
          </g>

          {/* Eyebrows */}
          <path d="M123 100 Q 130 97 137 100" stroke="#382219" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <path d="M143 100 Q 150 97 157 100" stroke="#382219" strokeWidth="1.5" strokeLinecap="round" fill="none" />

          {/* Cute Anime Nose */}
          <ellipse cx="140" cy="124" rx="1.2" ry="0.8" fill="#d59984" />

          {/* =============================================================== */}
          {/* MOUTH (SPEECH-SYNCED)                                           */}
          {/* =============================================================== */}
          <g className="cosplay-mouth" transform="translate(140, 135)">
            {isSpeaking ? (
              mouthOpen ? (
                // Open Speaking Mouth
                <g>
                  <path d="M-5 0 Q 0 -4 5 0 Q 0 6 -5 0 Z" fill="url(#cosplayLips)" />
                  <ellipse cx="0" cy="1" rx="3.5" ry="2" fill="#4c0519" />
                </g>
              ) : (
                // Closed Smile Transition
                <path d="M-6 0 Q 0 -2 6 0 Q 0 3 -6 0 Z" fill="url(#cosplayLips)" />
              )
            ) : (
              // Gentle Polite Smile
              <path d="M-5 0 Q 0 4 5 0" stroke="#e11d48" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            )}
          </g>

          {/* =============================================================== */}
          {/* FRONT HAIR BANGS & BLUE RIBBON BOW CLIP                         */}
          {/* =============================================================== */}
          <g className="cosplay-bangs">
            {/* Straight Bangs */}
            <path
              d="M115 85 C 118 65, 162 65, 165 85 C 168 115, 172 135, 170 142 C 164 135, 158 110, 155 98 C 145 92, 135 94, 125 98 C 122 110, 116 135, 110 142 C 108 135, 112 115, 115 85 Z"
              fill="url(#cosplayHair)"
            />

            {/* Characteristic Blue Ribbon Bow Clip on Viewer's Right (Character's Left) */}
            <g transform="translate(162, 85) rotate(-20)">
              {/* Ribbon Center Knot */}
              <circle cx="0" cy="0" r="3.5" fill="#1d4ed8" />
              {/* Left Bow Loop */}
              <path d="M-3 -2 C -12 -8, -16 6, -3 3 Z" fill="url(#cosplayRibbon)" />
              {/* Right Bow Loop */}
              <path d="M3 -2 C 12 -8, 16 6, 3 3 Z" fill="url(#cosplayRibbon)" />
              {/* Ribbon Tails */}
              <path d="M-2 3 C -5 14, -1 18, 2 20 C 3 16, 2 10, 1 3 Z" fill="url(#cosplayRibbon)" />
            </g>
          </g>
        </g>
      </g>

      {/* Floating Status Badge */}
      <g transform="translate(140, 480)">
        <rect
          x="-70"
          y="-8"
          width="140"
          height="16"
          rx="8"
          fill="#020617"
          stroke="#38bdf8"
          strokeWidth="0.8"
          opacity="0.9"
        />
        <circle cx="-58" cy="0" r="3" fill={isSpeaking ? '#22c55e' : '#38bdf8'} />
        <text
          x="3"
          y="3.2"
          fill="#e2e8f0"
          fontSize="7"
          fontWeight="bold"
          textAnchor="middle"
          fontFamily="monospace"
        >
          {isSpeaking ? 'AOI-CHAN • SPEAKING' : 'AOI-CHAN • VIRTUAL HOST'}
        </text>
      </g>
    </g>
  );
};
