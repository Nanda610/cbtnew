import React from 'react';

export interface HijabAiStudentPresenterProps {
  isSpeaking: boolean;
  eyeBlink: boolean;
  mouthOpen: boolean;
  activePose?: 'welcome' | 'pointing' | 'clasped' | 'tablet' | 'auto';
  schoolName?: string;
  enableBreath?: boolean;
}

/**
 * AI Digital Human Presenter — Siswi SMP Cantik & Anggun Berkerudung (Pemandu CBT)
 * Karakter Pemandu Ujian Virtual SMP berpenampilan siswi berhijab putih rapi,
 * berseragam resmi SMP Indonesia (putih-biru tua navy dengan emblem OSIS SMP),
 * wajah realistis proporsional, kedipan alami, gerak bibir sinkron audio,
 * serta gestur anggun dan santun untuk memandu peserta ujian.
 */
export const HijabAiStudentPresenter: React.FC<HijabAiStudentPresenterProps> = ({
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
    <g className="ai-hijab-student-presenter-root">
      <defs>
        {/* ================================================================= */}
        {/* 1. REALISTIC NATURAL ASIAN SKIN SHADING & SOFT CHEEK BLUSH        */}
        {/* ================================================================= */}
        <linearGradient id="hijabSkinBase" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#fae7dc" />
          <stop offset="45%" stopColor="#f7d4c5" />
          <stop offset="85%" stopColor="#eab7a5" />
          <stop offset="100%" stopColor="#dba18e" />
        </linearGradient>

        <radialGradient id="hijabFaceContour" cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor="#fff5ee" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#f7d4c5" stopOpacity="0.35" />
          <stop offset="88%" stopColor="#cf8b77" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ae6854" stopOpacity="0.9" />
        </radialGradient>

        <radialGradient id="hijabCheekBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f472b6" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#fb7185" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#f7d4c5" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="hijabNeckShadow" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#9e5a47" />
          <stop offset="45%" stopColor="#bf7b67" />
          <stop offset="100%" stopColor="#f2c5b4" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 2. REALISTIC WHITE SCHOOL HIJAB SEGI EMPAT (VOAL FABRIC & FOLDS)  */}
        {/* ================================================================= */}
        <linearGradient id="hijabWhiteFabric" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#f8fafc" />
          <stop offset="70%" stopColor="#f1f5f9" />
          <stop offset="90%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>

        <linearGradient id="hijabSegiEmpatWhite" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="25%" stopColor="#f8fafc" />
          <stop offset="60%" stopColor="#f1f5f9" />
          <stop offset="85%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>

        <linearGradient id="hijabSegiEmpatLapel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#f8fafc" />
          <stop offset="80%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>

        <linearGradient id="hijabTegakPeak" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>

        <linearGradient id="hijabDeepFold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#f8fafc" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.7" />
        </linearGradient>

        <linearGradient id="hijabCrownLight" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>

        <linearGradient id="innerCiput" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="50%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 3. 2D CHIBI ANIME SPARKLING TEAL-EMERALD IRIS (CANTIK & BERBINAR) */}
        {/* ================================================================= */}
        <radialGradient id="chibiAiraIris" cx="50%" cy="38%" r="56%">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="25%" stopColor="#2dd4bf" />
          <stop offset="55%" stopColor="#0d9488" />
          <stop offset="80%" stopColor="#0f766e" />
          <stop offset="95%" stopColor="#115e59" />
          <stop offset="100%" stopColor="#042f2e" />
        </radialGradient>

        <linearGradient id="chibiAiraIrisCrescent" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.95" />
          <stop offset="40%" stopColor="#5eead4" stopOpacity="0.75" />
          <stop offset="85%" stopColor="#14b8a6" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="chibiKawaiiBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fb7185" stopOpacity="0.65" />
          <stop offset="45%" stopColor="#f43f5e" stopOpacity="0.32" />
          <stop offset="85%" stopColor="#fda4af" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="chibiFaceGlow" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#fff1eb" stopOpacity="0.65" />
          <stop offset="85%" stopColor="#fed7aa" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.1" />
        </radialGradient>

        <radialGradient id="hijabIris" cx="42%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#1c110b" />
          <stop offset="30%" stopColor="#442617" />
          <stop offset="65%" stopColor="#663b24" />
          <stop offset="85%" stopColor="#3d2214" />
          <stop offset="100%" stopColor="#140a06" />
        </radialGradient>

        {/* ================================================================= */}
        {/* 4. NATURAL YOUTHFUL CHIBI LIPS                                   */}
        {/* ================================================================= */}
        <linearGradient id="hijabLipGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="40%" stopColor="#f43f5e" />
          <stop offset="75%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#be123c" />
        </linearGradient>

        <linearGradient id="chibiLipGloss" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="60%" stopColor="#fecdd3" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 5. OFFICIAL INDONESIAN SMP UNIFORM (WHITE SHIRT & NAVY BLUE VEST) */}
        {/* ================================================================= */}
        <linearGradient id="smpNavyVest" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="35%" stopColor="#172554" />
          <stop offset="70%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>

        <linearGradient id="smpNavySkirt" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="50%" stopColor="#172554" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        <linearGradient id="smpWhiteShirt" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="40%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 6. NEURAL HOLOGRAM STAGE & AURA                                  */}
        {/* ================================================================= */}
        <radialGradient id="hijabNeuralAura" cx="50%" cy="30%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity={isSpeaking ? '0.45' : '0.22'} />
          <stop offset="50%" stopColor="#2dd4bf" stopOpacity={isSpeaking ? '0.28' : '0.12'} />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="hijabHoloFloor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.5" />
          <stop offset="75%" stopColor="#0f172a" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ----------------------------------------------------------------- */}
      {/* A. NEURAL HOLOGRAM AMBIENT LIGHT & STAGE FLOOR                    */}
      {/* ----------------------------------------------------------------- */}
      <g className="hijab-holo-ambient">
        {/* Soft Ambient Glow behind head & shoulders */}
        <ellipse cx="140" cy="180" rx="95" ry="140" fill="url(#hijabNeuralAura)" />

        {/* Floor Stage Rings */}
        <ellipse cx="140" cy="460" rx="90" ry="18" fill="url(#hijabHoloFloor)" />
        <ellipse
          cx="140"
          cy="460"
          rx="76"
          ry="14"
          fill="none"
          stroke="#2dd4bf"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.85"
        />
        <ellipse
          cx="140"
          cy="460"
          rx="52"
          ry="9"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="1.2"
          opacity="0.75"
        />

        {/* Shoe Occlusion Shadow */}
        <ellipse cx="120" cy="454" rx="18" ry="5" fill="#030712" opacity="0.8" />
        <ellipse cx="160" cy="454" rx="18" ry="5" fill="#030712" opacity="0.8" />

        {/* Stage Crosshair Lines */}
        <line x1="140" y1="447" x2="140" y2="473" stroke="#2dd4bf" strokeWidth="0.8" opacity="0.5" />
        <line x1="75" y1="460" x2="205" y2="460" stroke="#2dd4bf" strokeWidth="0.8" opacity="0.5" />
      </g>

      {/* ----------------------------------------------------------------- */}
      {/* B. ANIMATED SISWI SMP BODY CONTAINER                              */}
      {/* ----------------------------------------------------------------- */}
      <g
        className="hijab-student-animated-body"
        style={{
          transformOrigin: '140px 455px',
          animation: enableBreath ? 'hijabStudentBreathing 3.6s ease-in-out infinite' : 'none',
        }}
      >
        {/* =============================================================== */}
        {/* 1. LOWER BODY: ROK PANJANG REMPEL BIRU SMP & SEPATU SEKOLAH     */}
        {/* =============================================================== */}
        <g className="hijab-lower-body">
          {/* Black School Shoes with White Socks */}
          {/* Left Shoe */}
          <path
            d="M106 443 C 106 438, 117 436, 128 437 C 136 438, 137 444, 136 451 C 134 456, 118 456, 109 454 C 104 452, 106 447, 106 443 Z"
            fill="#090d16"
            stroke="#1e293b"
            strokeWidth="0.8"
          />
          <ellipse cx="122" cy="442" rx="9" ry="2.2" fill="#475569" opacity="0.4" />
          <path d="M112 437 L 112 433 L 128 433 L 128 437 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.5" />

          {/* Right Shoe */}
          <path
            d="M144 437 C 153 436, 166 438, 166 443 C 166 447, 168 452, 163 454 C 154 456, 138 456, 136 451 C 135 444, 136 438, 144 437 Z"
            fill="#090d16"
            stroke="#1e293b"
            strokeWidth="0.8"
          />
          <ellipse cx="150" cy="442" rx="9" ry="2.2" fill="#475569" opacity="0.4" />
          <path d="M144 437 L 144 433 L 160 433 L 160 437 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.5" />

          {/* Rok Panjang Rempel Biru Tua SMP (Modest Long Pleated Skirt) */}
          <path
            d="M108 275 C 102 330, 96 395, 94 436 L 178 436 C 176 395, 170 330, 164 275 Z"
            fill="url(#smpNavySkirt)"
          />

          {/* Skirt Pleats (Rempel Lipitan Rok SMP) */}
          <line x1="108" y1="285" x2="102" y2="435" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="120" y1="282" x2="116" y2="435" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="132" y1="280" x2="130" y2="435" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="140" y1="280" x2="140" y2="435" stroke="#090d16" strokeWidth="2" />
          <line x1="148" y1="280" x2="150" y2="435" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="160" y1="282" x2="164" y2="435" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="172" y1="285" x2="178" y2="435" stroke="#0f172a" strokeWidth="1.5" />

          {/* Skirt Fold Highlights */}
          <line x1="126" y1="285" x2="123" y2="430" stroke="#3b82f6" strokeWidth="0.8" opacity="0.3" />
          <line x1="154" y1="285" x2="157" y2="430" stroke="#3b82f6" strokeWidth="0.8" opacity="0.3" />

          {/* School Uniform Black Belt & Buckle at Waist */}
          <path d="M106 270 L 166 270 L 164 278 L 108 278 Z" fill="#0f172a" />
          <rect x="135" y="269" width="10" height="9" rx="1.5" fill="#facc15" stroke="#92400e" strokeWidth="0.6" />
          <rect x="137" y="271" width="6" height="5" rx="0.5" fill="#0f172a" />
        </g>

        {/* =============================================================== */}
        {/* 2. UPPER BODY: SERAGAM PUTIH & ROMPI BIRU SMP                   */}
        {/* =============================================================== */}
        <g className="hijab-upper-body">
          {/* White School Shirt Base */}
          <path d="M112 165 L 168 165 L 164 274 L 108 274 Z" fill="url(#smpWhiteShirt)" />

          {/* Navy Blue School Uniform Vest (Rompi SMP Negeri) */}
          <path
            d="M102 170 C 114 165, 166 165, 178 170 C 182 205, 178 245, 168 274 L 112 274 C 102 245, 98 205, 102 170 Z"
            fill="url(#smpNavyVest)"
          />

          {/* Vest V-Neck Opening */}
          <path d="M125 170 L 140 215 L 155 170 Z" fill="url(#smpWhiteShirt)" />
          {/* Official SMP Navy Tie (Dasi SMP Biru Tua) */}
          <path d="M136 182 L 144 182 L 146 230 L 140 238 L 134 230 Z" fill="#1e3a8a" stroke="#0f172a" strokeWidth="0.8" />
          <line x1="140" y1="182" x2="140" y2="235" stroke="#60a5fa" strokeWidth="0.6" opacity="0.5" />
          {/* Dasi Clip Pin */}
          <rect x="135" y="200" width="10" height="2" rx="0.5" fill="#facc15" />

          {/* OSIS SMP Badge on Left Chest (Lambang Kuning-Cokelat OSIS SMP) */}
          <g transform="translate(114, 210) scale(0.65)">
            <path
              d="M0 0 L 18 0 C 18 10, 16 20, 9 24 C 2 20, 0 10, 0 0 Z"
              fill="#ca8a04"
              stroke="#eab308"
              strokeWidth="0.8"
            />
            <path
              d="M3 3 L 15 3 C 15 10, 13 17, 9 20 C 5 17, 3 10, 3 3 Z"
              fill="#1e3a8a"
            />
            {/* Tiny OSIS Wing & Book Icon */}
            <circle cx="9" cy="8" r="2.5" fill="#facc15" />
            <path d="M5 13 Q 9 11 13 13" stroke="#facc15" strokeWidth="0.8" fill="none" />
          </g>

          {/* School Name Tag on Right Chest */}
          <rect x="146" y="212" width="18" height="6" rx="1" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.6" />
          <text x="148" y="216.5" fontSize="3.5" fontFamily="sans-serif" fontWeight="bold" fill="#0f172a">
            SMP NEGERI
          </text>

          {/* Lanyard Pemandu CBT (Kalung Tanda Pengenal) */}
          <path d="M128 170 Q 140 215 137 240" stroke="#0d9488" strokeWidth="1.2" fill="none" opacity="0.8" />
          <path d="M152 170 Q 140 215 143 240" stroke="#0d9488" strokeWidth="1.2" fill="none" opacity="0.8" />
          {/* ID Card Badge */}
          <rect x="132" y="240" width="16" height="20" rx="1.5" fill="#ffffff" stroke="#0d9488" strokeWidth="0.8" />
          <rect x="134" y="242" width="12" height="6" rx="0.5" fill="#0d9488" />
          <text x="135" y="246" fontSize="2.8" fontFamily="sans-serif" fontWeight="bold" fill="#ffffff">
            CBT GUIDE
          </text>
          <circle cx="140" cy="252" r="2" fill="#94a3b8" />
          <rect x="135" y="256" width="10" height="2" fill="#cbd5e1" />
        </g>

        {/* =============================================================== */}
        {/* 3. ARMS & INTERACTIVE CBT PRESENTER GESTURES                     */}
        {/* =============================================================== */}
        <g className="hijab-arms-and-gestures">
          {isPointing ? (
            /* POSE 1: RIGHT HAND ELEGANTLY POINTING TOWARDS CBT CONTENT WITH HUD RING */
            <g className="gesture-pointing">
              {/* Left Arm resting gracefully at waist */}
              <path
                d="M102 175 C 92 205, 90 240, 102 265 C 108 275, 115 272, 114 262 C 106 242, 106 210, 112 178 Z"
                fill="url(#smpNavyVest)"
                stroke="#0f172a"
                strokeWidth="0.8"
              />
              {/* Left White Cuff & Polite Hand */}
              <path d="M103 262 L 109 261 L 110 268 L 104 269 Z" fill="#ffffff" />
              <path
                d="M104 268 C 104 274, 110 278, 114 274 C 117 270, 114 265, 110 264 Z"
                fill="url(#hijabSkinBase)"
                stroke="#c8836d"
                strokeWidth="0.6"
              />

              {/* Right Arm Extends Angled to the Right with Presenter Gesture */}
              <path
                d="M176 175 C 195 195, 215 205, 230 195 C 238 188, 235 180, 222 178 C 205 178, 190 172, 178 168 Z"
                fill="url(#smpNavyVest)"
                stroke="#0f172a"
                strokeWidth="0.8"
              />
              {/* Right White Cuff */}
              <path d="M226 182 L 234 186 L 232 192 L 224 188 Z" fill="#ffffff" />

              {/* Delicate Hand Gesturing toward Presentation */}
              <g transform="translate(232, 185)">
                {/* Palm and fingers open gracefully */}
                <path
                  d="M0 0 C 8 2, 16 0, 22 -3 C 24 -4, 25 -7, 21 -8 C 16 -8, 10 -6, 5 -4 C 2 -5, 0 -3, 0 0 Z"
                  fill="url(#hijabSkinBase)"
                  stroke="#c8836d"
                  strokeWidth="0.6"
                />
                {/* Thumb */}
                <path d="M2 -3 C 6 -7, 10 -8, 12 -7" stroke="#c8836d" strokeWidth="0.8" fill="none" />
                {/* Finger crease */}
                <line x1="8" y1="-2" x2="16" y2="-4" stroke="#c8836d" strokeWidth="0.6" />
                <line x1="9" y1="0" x2="17" y2="-2" stroke="#c8836d" strokeWidth="0.6" />

                {/* Tech HUD Target Glow from Pointing Finger */}
                <circle cx="24" cy="-4" r="7" fill="none" stroke="#2dd4bf" strokeWidth="1" strokeDasharray="3 2" opacity="0.8">
                  <animate attributeName="r" values="5;9;5" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0.3;0.9" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx="24" cy="-4" r="2.5" fill="#38bdf8" />
              </g>
            </g>
          ) : isWelcome ? (
            /* POSE 2: BOTH HANDS OPEN WELCOMING CBT CANDIDATES */
            <g className="gesture-welcome">
              {/* Left Arm Welcoming */}
              <path
                d="M102 175 C 88 195, 82 225, 92 245 C 98 252, 105 248, 104 238 C 96 222, 100 198, 110 178 Z"
                fill="url(#smpNavyVest)"
              />
              <path d="M89 240 L 96 240 L 96 248 L 89 248 Z" fill="#ffffff" />
              <ellipse cx="94" cy="254" rx="5" ry="7" fill="url(#hijabSkinBase)" stroke="#c8836d" strokeWidth="0.6" />

              {/* Right Arm Welcoming */}
              <path
                d="M178 175 C 192 195, 198 225, 188 245 C 182 252, 175 248, 176 238 C 184 222, 180 198, 170 178 Z"
                fill="url(#smpNavyVest)"
              />
              <path d="M184 240 L 191 240 L 191 248 L 184 248 Z" fill="#ffffff" />
              <ellipse cx="186" cy="254" rx="5" ry="7" fill="url(#hijabSkinBase)" stroke="#c8836d" strokeWidth="0.6" />
            </g>
          ) : isTablet ? (
            /* POSE 3: HOLDING MODERN SLIM DIGITAL CBT TABLET */
            <g className="gesture-tablet">
              <path
                d="M104 175 C 96 210, 105 245, 122 255 L 126 245 C 114 235, 108 205, 114 175 Z"
                fill="url(#smpNavyVest)"
              />
              <path
                d="M176 175 C 184 210, 175 245, 158 255 L 154 245 C 166 235, 172 205, 166 175 Z"
                fill="url(#smpNavyVest)"
              />
              {/* Digital Tablet Frame */}
              <rect
                x="116"
                y="218"
                width="48"
                height="34"
                rx="3"
                fill="#090d16"
                stroke="#2dd4bf"
                strokeWidth="1.2"
                className="drop-shadow-lg"
              />
              <rect x="119" y="221" width="42" height="28" rx="1.5" fill="#0f172a" />
              {/* Tablet Screen UI */}
              <text x="122" y="228" fontSize="4.2" fontFamily="monospace" fontWeight="bold" fill="#2dd4bf">
                CBT SMP EXAM
              </text>
              <line x1="122" y1="231" x2="157" y2="231" stroke="#334155" strokeWidth="0.8" />
              <rect x="122" y="234" width="22" height="3" rx="0.5" fill="#38bdf8" opacity="0.8" />
              <rect x="122" y="239" width="30" height="2.5" rx="0.5" fill="#64748b" opacity="0.6" />
              <circle cx="154" cy="242" r="3" fill="#10b981" />
            </g>
          ) : (
            /* POSE 4: CLASPED HANDS IN FRONT (POLITE SANTUN SISWI) */
            <g className="gesture-clasped">
              <path
                d="M104 175 C 98 210, 115 245, 134 250 L 136 242 C 122 238, 110 205, 114 175 Z"
                fill="url(#smpNavyVest)"
              />
              <path
                d="M176 175 C 182 210, 165 245, 146 250 L 144 242 C 158 238, 170 205, 166 175 Z"
                fill="url(#smpNavyVest)"
              />
              {/* Clasped Hands Together */}
              <ellipse cx="140" cy="248" rx="8" ry="6" fill="url(#hijabSkinBase)" stroke="#c8836d" strokeWidth="0.6" />
              <line x1="136" y1="246" x2="144" y2="246" stroke="#c8836d" strokeWidth="0.8" />
              <line x1="137" y1="250" x2="143" y2="250" stroke="#c8836d" strokeWidth="0.8" />
            </g>
          )}
        </g>

        {/* =============================================================== */}
        {/* 4. REALISTIC WHITE SCHOOL HIJAB SEGI EMPAT: BACK DRAPE & SILHOUETTE */}
        {/* =============================================================== */}
        <g className="hijab-back-drape">
          {/* Back Volume behind neck and cascading symmetrically over shoulders */}
          <path
            d="M140 58 C 102 58, 86 105, 86 165 C 86 186, 105 200, 140 210 C 175 200, 194 186, 194 165 C 194 105, 178 58, 140 58 Z"
            fill="url(#hijabSegiEmpatWhite)"
            stroke="#cbd5e1"
            strokeWidth="0.8"
          />
          {/* Symmetrical gentle back shoulder fold lines */}
          <path d="M96 135 Q 92 168 102 195" stroke="#cbd5e1" strokeWidth="1" fill="none" opacity="0.6" />
          <path d="M184 135 Q 188 168 178 195" stroke="#cbd5e1" strokeWidth="1" fill="none" opacity="0.6" />
          <path d="M140 68 L 140 205" stroke="#e2e8f0" strokeWidth="1.2" fill="none" opacity="0.4" />
        </g>

        {/* =============================================================== */}
        {/* 5. 2D WANITA CHIBI CANTIK & LUCU FACE & HEAD (AVATAR AIRA)       */}
        {/* =============================================================== */}
        <g className="hijab-head-and-face">
          {/* Leher Tertutup Penuh dengan Kain Kerudung Putih Rapi (100% Tertutup Kerudung) */}
          <path
            d="M124 135 L 156 135 L 160 174 L 120 174 Z"
            fill="url(#hijabSegiEmpatWhite)"
            stroke="#cbd5e1"
            strokeWidth="0.8"
          />
          {/* Bayangan Lipatan Lembut Kain Penutup Leher di Bawah Dagu */}
          <path
            d="M128 138 Q 140 144 152 138 L 154 168 Q 140 172 126 168 Z"
            fill="url(#hijabDeepFold)"
            opacity="0.25"
          />

          {/* Kontur Wajah 2D Chibi Pipi Mochi Bulat Imut & Dagu Cantik (Berakhir Rapi di Dagu) */}
          <path
            d="M119 90 C 117 72, 163 72, 161 90 C 163 108, 161 122, 152 135 C 147 139.5, 143 140.5, 140 140.5 C 137 140.5, 133 139.5, 128 135 C 119 122, 117 108, 119 90 Z"
            fill="url(#hijabSkinBase)"
            stroke="#f4a28c"
            strokeWidth="0.8"
          />

          {/* Kilau Porselen Lembut Wajah Chibi (Porcelain Face Glow) */}
          <path
            d="M119 90 C 117 72, 163 72, 161 90 C 163 108, 161 122, 152 135 C 147 139.5, 143 140.5, 140 140.5 C 137 140.5, 133 139.5, 128 135 C 119 122, 117 108, 119 90 Z"
            fill="url(#chibiFaceGlow)"
            opacity="0.9"
          />

          {/* Forehead Glow Highlight */}
          <ellipse cx="140" cy="85" rx="12" ry="5" fill="#ffffff" opacity="0.32" />

          {/* Inner Ciput Rapi di Bawah Kerudung Segi Empat */}
          <path
            d="M122 80 Q 140 76 158 80 Q 140 78 122 80 Z"
            fill="url(#innerCiput)"
            opacity="0.8"
          />

          {/* ============================================================= */}
          {/* PIPI MERONA KAWAII CHIBI DENGAN GARIS BLUSH '///' & SPARKLE  */}
          {/* ============================================================= */}
          <g className="chibi-blush-cheeks">
            {/* Pipi Merona Lembut Kiri & Kanan */}
            <ellipse cx="125" cy="114" rx="7.5" ry="4.5" fill="url(#chibiKawaiiBlush)" />
            <ellipse cx="155" cy="114" rx="7.5" ry="4.5" fill="url(#chibiKawaiiBlush)" />

            {/* Garis Merona Anime Lucu (Kawaii Blush Slashes '///') Kiri */}
            <line x1="122" y1="113" x2="120" y2="117" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="125" y1="112" x2="123" y2="116" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="128" y1="113" x2="126" y2="117" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />

            {/* Garis Merona Anime Lucu Kanan */}
            <line x1="152" y1="113" x2="154" y2="117" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="155" y1="112" x2="157" y2="116" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="158" y1="113" x2="160" y2="117" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" />

            {/* Kilau Bintang Kecil Imut di Pipi */}
            <circle cx="123.5" cy="111" r="0.9" fill="#ffffff" opacity="0.95" />
            <circle cx="156.5" cy="111" r="0.9" fill="#ffffff" opacity="0.95" />
          </g>

          {/* ============================================================= */}
          {/* A. ALIS 2D CHIBI LEMBUT, CANTIK & EKSPRESIF                   */}
          {/* ============================================================= */}
          <g className="chibi-eyebrows">
            {/* Alis Kiri Melengkung Manis */}
            <path
              d="M124 95 Q 130 91.5 137 94"
              stroke="#261710"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.95"
            />
            {/* Alis Kanan Melengkung Manis */}
            <path
              d="M143 94 Q 150 91.5 156 95"
              stroke="#261710"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.95"
            />
          </g>

          {/* ============================================================= */}
          {/* B. MATA 2D CHIBI ANIME BESAR, CANTIK, LENTIK & SANGAT BERBINAR */}
          {/* ============================================================= */}
          <g className="chibi-anime-eyes">
            {eyeBlink ? (
              /* KEDIPAN MATA CHIBI IMUT & BAHAGIA (HAPPY CLOSED EYES) */
              <g className="chibi-eyes-blinking">
                {/* Kelopak Mata Kiri Menutup Manis Melengkung Bahagia */}
                <path
                  d="M124 105 Q 130 110 137 105"
                  stroke="#1c110b"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Bulu Mata Lentik Kiri */}
                <path d="M137 105 Q 139 104 140 102" stroke="#1c110b" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                <line x1="128" y1="107.5" x2="127" y2="109.5" stroke="#1c110b" strokeWidth="1" strokeLinecap="round" />
                <line x1="134" y1="107.5" x2="135" y2="109.5" stroke="#1c110b" strokeWidth="1" strokeLinecap="round" />

                {/* Kelopak Mata Kanan Menutup Manis */}
                <path
                  d="M143 105 Q 150 110 156 105"
                  stroke="#1c110b"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Bulu Mata Lentik Kanan */}
                <path d="M143 105 Q 141 104 140 102" stroke="#1c110b" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                <line x1="146" y1="107.5" x2="145" y2="109.5" stroke="#1c110b" strokeWidth="1" strokeLinecap="round" />
                <line x1="152" y1="107.5" x2="153" y2="109.5" stroke="#1c110b" strokeWidth="1" strokeLinecap="round" />
              </g>
            ) : (
              /* MATA CHIBI TERBUKA LEBAR, CANTIK, GEMAS & BERBINAR-BINAR */
              <g className="chibi-eyes-open">
                {/* --- MATA KIRI CHIBI --- */}
                {/* Sclera Putih Bersih */}
                <path
                  d="M124 104 Q 130 98 137.5 104 Q 130 112.5 124 104 Z"
                  fill="#ffffff"
                  stroke="#e2e8f0"
                  strokeWidth="0.5"
                />
                {/* Bayangan Halus Bagian Atas Sclera */}
                <path
                  d="M124 104 Q 130 98 137.5 104 Q 130 101.5 124 104 Z"
                  fill="#cbd5e1"
                  opacity="0.6"
                />

                {/* Iris Besar Berkilau Permata Teal-Zamrud Anime */}
                <ellipse cx="130.5" cy="105.2" rx="5.2" ry="6.6" fill="url(#chibiAiraIris)" />

                {/* Kilau Bulan Sabit Luminous Bagian Bawah Iris (Kemilau Permata) */}
                <path
                  d="M126.2 107.5 C 127.5 111, 133.5 111, 134.8 107.5 C 133 109.2, 128 109.2, 126.2 107.5 Z"
                  fill="url(#chibiAiraIrisCrescent)"
                />

                {/* Pupil Anime Pekat */}
                <ellipse cx="130.5" cy="104.8" rx="2.2" ry="3.1" fill="#042f2e" />

                {/* Specular Catchlights (Binar Mata Gemas & Menawan) */}
                {/* 1. Catchlight Utama Lonjong Besar Kiri-Atas */}
                <ellipse
                  cx="128.5"
                  cy="102"
                  rx="2.1"
                  ry="2.7"
                  transform="rotate(-15 128.5 102)"
                  fill="#ffffff"
                />
                {/* 2. Catchlight Bulat Kanan-Bawah */}
                <circle cx="133.2" cy="108.2" r="1.3" fill="#ffffff" opacity="0.95" />
                {/* 3. Bintang Kemilau Kecil 4-Sudut (Star Sparkle) */}
                <path
                  d="M129.5 107 L 130 108 L 131 108.3 L 130 108.6 L 129.5 109.6 L 129 108.6 L 128 108.3 L 129 108 Z"
                  fill="#ffffff"
                  opacity="0.95"
                />

                {/* Garis Kelopak Ganda Manis (Double Eyelid) */}
                <path d="M125 100 Q 130 98 136 100" stroke="#c8836d" strokeWidth="0.8" fill="none" opacity="0.75" />

                {/* Garis Bulu Mata Atas Lentik Tebal Khas Anime Chibi */}
                <path
                  d="M123.5 104 Q 130 98.2 137.5 103 C 139.5 101.5 140.2 100.2 138.8 98.8"
                  stroke="#1c110b"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Bulu Mata Bawah Halus */}
                <path d="M126 108.5 Q 130 110.5 135 108.5" stroke="#1c110b" strokeWidth="0.7" fill="none" opacity="0.6" />
                <line x1="135" y1="108.5" x2="136.5" y2="109.5" stroke="#1c110b" strokeWidth="0.8" strokeLinecap="round" />

                {/* --- MATA KANAN CHIBI --- */}
                {/* Sclera Putih Bersih */}
                <path
                  d="M142.5 104 Q 150 98 156 104 Q 150 112.5 142.5 104 Z"
                  fill="#ffffff"
                  stroke="#e2e8f0"
                  strokeWidth="0.5"
                />
                {/* Bayangan Halus Bagian Atas Sclera */}
                <path
                  d="M142.5 104 Q 150 98 156 104 Q 150 101.5 142.5 104 Z"
                  fill="#cbd5e1"
                  opacity="0.6"
                />

                {/* Iris Besar Berkilau Permata Teal-Zamrud Anime */}
                <ellipse cx="149.5" cy="105.2" rx="5.2" ry="6.6" fill="url(#chibiAiraIris)" />

                {/* Kilau Bulan Sabit Luminous Bagian Bawah Iris */}
                <path
                  d="M145.2 107.5 C 146.5 111, 152.5 111, 153.8 107.5 C 152 109.2, 147 109.2, 145.2 107.5 Z"
                  fill="url(#chibiAiraIrisCrescent)"
                />

                {/* Pupil Anime Pekat */}
                <ellipse cx="149.5" cy="104.8" rx="2.2" ry="3.1" fill="#042f2e" />

                {/* Specular Catchlights Kanan */}
                <ellipse
                  cx="147.5"
                  cy="102"
                  rx="2.1"
                  ry="2.7"
                  transform="rotate(-15 147.5 102)"
                  fill="#ffffff"
                />
                <circle cx="152.2" cy="108.2" r="1.3" fill="#ffffff" opacity="0.95" />
                <path
                  d="M148.5 107 L 149 108 L 150 108.3 L 149 108.6 L 148.5 109.6 L 148 108.6 L 147 108.3 L 148 108 Z"
                  fill="#ffffff"
                  opacity="0.95"
                />

                {/* Garis Kelopak Ganda Manis Kanan */}
                <path d="M144 100 Q 150 98 155 100" stroke="#c8836d" strokeWidth="0.8" fill="none" opacity="0.75" />

                {/* Garis Bulu Mata Atas Lentik Tebal Kanan */}
                <path
                  d="M156.5 104 Q 150 98.2 142.5 103 C 140.5 101.5 139.8 100.2 141.2 98.8"
                  stroke="#1c110b"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Bulu Mata Bawah Halus Kanan */}
                <path d="M145 108.5 Q 150 110.5 155 108.5" stroke="#1c110b" strokeWidth="0.7" fill="none" opacity="0.6" />
                <line x1="145" y1="108.5" x2="143.5" y2="109.5" stroke="#1c110b" strokeWidth="0.8" strokeLinecap="round" />
              </g>
            )}
          </g>

          {/* ============================================================= */}
          {/* C. HIDUNG KANCING MUNGIL CHIBI IMUT (CUTE BUTTON NOSE)       */}
          {/* ============================================================= */}
          <g className="chibi-nose">
            <circle cx="140" cy="117.2" r="1.1" fill="#fb7185" opacity="0.75" />
            <circle cx="139.7" cy="116.6" r="0.6" fill="#ffffff" />
          </g>

          {/* ============================================================= */}
          {/* D. BIBIR & SENYUMAN CHIBI IMUT, MANIS & BERKILAU              */}
          {/* ============================================================= */}
          <g className="chibi-mouth">
            {isSpeaking && mouthOpen ? (
              /* MULUT CHIBI TERBUKA BERBICARA CERIA & GEMAS (OPEN TALKING MOUTH) */
              <g className="chibi-mouth-speaking">
                {/* Rongga Mulut Ceria */}
                <path
                  d="M136 125 Q 140 126 144 125 C 145.5 131.5, 134.5 131.5, 136 125 Z"
                  fill="#9f1239"
                />
                {/* Barisan Gigi Putih Mungil Atas */}
                <path
                  d="M137 125.8 Q 140 126.8 143 125.8 L 143 127 Q 140 127.8 137 127 Z"
                  fill="#ffffff"
                />
                {/* Lidah Merah Muda Imut */}
                <ellipse cx="140" cy="130" rx="3.2" ry="1.4" fill="#fb7185" />
                {/* Kontur Bibir Merona */}
                <path
                  d="M136 125 Q 140 126 144 125 C 145.5 131.5, 134.5 131.5, 136 125 Z"
                  stroke="#be123c"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Kilau Bibir */}
                <circle cx="137.5" cy="125.6" r="0.6" fill="#ffffff" opacity="0.8" />
              </g>
            ) : (
              /* SENYUMAN CHIBI MANIS MELENGKUNG DENGAN CORNER CAT-SMILE */
              <g className="chibi-mouth-smiling">
                {/* Bibir Atas Lekukan Cupid's Bow Manis */}
                <path
                  d="M135 125.5 Q 137.5 126.8 140 126 Q 142.5 126.8 145 125.5 Q 140 127.2 135 125.5 Z"
                  fill="url(#hijabLipGradient)"
                />
                {/* Bibir Bawah Penuh & Berkilau */}
                <path
                  d="M135.5 125.8 Q 140 129.5 144.5 125.8 Q 140 127 135.5 125.8 Z"
                  fill="url(#hijabLipGradient)"
                />
                {/* Garis Senyum Chibi Melengkung Manis ke Atas di Ujung */}
                <path
                  d="M134.5 125.5 Q 137.5 126.8 140 126.5 Q 142.5 126.8 145.5 125.5"
                  stroke="#9f1239"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Kilau Lip Gloss Segar (Moisture Shine) */}
                <ellipse cx="140" cy="127.8" rx="2.2" ry="0.6" fill="#ffffff" opacity="0.75" />
                <circle cx="137.5" cy="126" r="0.5" fill="#ffffff" opacity="0.9" />
              </g>
            )}
          </g>
        </g>

        {/* =============================================================== */}
        {/* 6. FRONT DRAPING OF THE WHITE HIJAB SEGI EMPAT (RAPI & TEGAK)    */}
        {/* =============================================================== */}
        <g className="hijab-front-drapes">
          {/* Bingkai Kerudung Segi Empat Rapi dengan Lubang Wajah Sempurna (EvenOdd Cutout Menutup Leher Penuh) */}
          <path
            d="M140 56 C 104 56, 96 78, 96 115 C 96 136, 110 144, 128 145 L 140 145.5 L 152 145 C 170 144, 184 136, 184 115 C 184 78, 176 56, 140 56 Z M140 69 C 148 69, 159 75, 161 88 C 163 104, 158 123, 148 136 L 140 140.5 L 132 136 C 122 123, 117 104, 119 88 C 121 75, 132 69, 140 69 Z"
            fill="url(#hijabSegiEmpatWhite)"
            fillRule="evenodd"
            stroke="#cbd5e1"
            strokeWidth="0.8"
          />

          {/* Puncak Dahi Kerudung Segi Empat Tegak Paripurna (Upright Forehead Peak Sheen) */}
          <path
            d="M125 70 Q 140 63.5 155 70"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.95"
          />
          <path
            d="M124 72 Q 140 65.5 156 72"
            stroke="#cbd5e1"
            strokeWidth="1"
            fill="none"
            opacity="0.7"
          />

          {/* Lipatan Samping Pipi Khas Kerudung Segi Empat (Rapat Menutup Leher di Bawah Dagu) */}
          <path
            d="M119 92 C 121 114, 126 130, 138 140.5"
            stroke="#cbd5e1"
            strokeWidth="1.2"
            fill="none"
            opacity="0.8"
          />
          <path
            d="M161 92 C 159 114, 154 130, 142 140.5"
            stroke="#cbd5e1"
            strokeWidth="1.2"
            fill="none"
            opacity="0.8"
          />

          {/* ============================================================= */}
          {/* JATUHAN DADA MODEL KERUDUNG SEGI EMPAT (MENUTUP LEHER PENUH) */}
          {/* ============================================================= */}
          {/* Base Triangular Drape across Shoulders & Chest */}
          <path
            d="M140 140.5 L 98 188 L 100 206 L 140 232 L 180 206 L 182 188 Z"
            fill="url(#hijabSegiEmpatWhite)"
            stroke="#cbd5e1"
            strokeWidth="0.8"
          />

          {/* Left Folded Triangular Flap (Lapisan Segi Empat Kiri) */}
          <path
            d="M140 140.5 L 98 190 L 138 231 L 140 140.5 Z"
            fill="url(#hijabSegiEmpatLapel)"
          />

          {/* Right Overlapping Triangular Flap (Lapisan Kanan Menyilang Rapi) */}
          <path
            d="M140 140.5 L 182 190 L 142 232 L 140 140.5 Z"
            fill="url(#hijabSegiEmpatWhite)"
            stroke="#cbd5e1"
            strokeWidth="0.8"
          />

          {/* Subtle Drop Shadow under Overlapping Right Flap */}
          <path
            d="M140 140.5 L 142 232 L 138 231 Z"
            fill="#94a3b8"
            opacity="0.35"
          />

          {/* Garis Setrikaan Tengah Rapi Kerudung Segi Empat (Crisp Ironed Center Crease) */}
          <line
            x1="140"
            y1="141"
            x2="141"
            y2="231"
            stroke="#cbd5e1"
            strokeWidth="1.2"
          />
          <line
            x1="141"
            y1="141"
            x2="142"
            y2="231"
            stroke="#ffffff"
            strokeWidth="0.8"
            opacity="0.9"
          />

          {/* Jahit Tepi Rapi Neci Halus Khas Kerudung Segi Empat (Fine Stitched Hemline) */}
          <path
            d="M102 189 L 140 230 L 178 189"
            stroke="#94a3b8"
            strokeWidth="0.75"
            strokeDasharray="3 1.5"
            fill="none"
            opacity="0.85"
          />
          <path
            d="M104 187 L 140 228 L 176 187"
            stroke="#ffffff"
            strokeWidth="0.6"
            fill="none"
            opacity="0.9"
          />

          {/* Symmetrical Delicate Drape Flow Lines on Chest */}
          <path
            d="M124 160 Q 132 185 130 215"
            stroke="#cbd5e1"
            strokeWidth="1"
            fill="none"
            opacity="0.5"
          />
          <path
            d="M156 160 Q 148 185 150 215"
            stroke="#cbd5e1"
            strokeWidth="1"
            fill="none"
            opacity="0.5"
          />

          {/* Jarum Pentul Mutiara Rapi di Bawah Dagu (Neat Pearl Pin under Chin) */}
          <rect x="139.2" y="139.5" width="1.6" height="4.5" rx="0.5" fill="#94a3b8" />
          <circle cx="140" cy="140.5" r="2.2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.6" />
          <circle cx="139.3" cy="139.8" r="0.7" fill="#ffffff" />
        </g>
      </g>

      {/* ----------------------------------------------------------------- */}
      {/* C. SPEAKING VOICE AURA WAVE (GELOMBANG SUARA SAAT MENJELASKAN)    */}
      {/* ----------------------------------------------------------------- */}
      {isSpeaking && (
        <g className="hijab-speaking-wave">
          <circle cx="140" cy="128" r="44" fill="none" stroke="#2dd4bf" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.65">
            <animate attributeName="r" values="36;52;36" dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0.2;0.8" dur="1.8s" repeatCount="indefinite" />
          </circle>
          <circle cx="140" cy="128" r="62" fill="none" stroke="#38bdf8" strokeWidth="1" strokeDasharray="4 4" opacity="0.45">
            <animate attributeName="r" values="52;68;52" dur="2.2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.6;0.1;0.6" dur="2.2s" repeatCount="indefinite" />
          </circle>
        </g>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* D. AMBIENT MAGIC PARTICLES / SPARKLES (KILAU ANGGUN)              */}
      {/* ----------------------------------------------------------------- */}
      <g className="hijab-sparkles" opacity="0.9">
        <g transform="translate(68, 120)">
          <path d="M0 -6 Q 0 0 6 0 Q 0 0 0 6 Q 0 0 -6 0 Q 0 0 0 -6 Z" fill="#2dd4bf" />
          <circle cx="0" cy="0" r="1.5" fill="#ffffff" />
          <animateTransform attributeName="transform" type="translate" values="68,120; 68,112; 68,120" dur="2.8s" repeatCount="indefinite" />
        </g>
        <g transform="translate(215, 135)">
          <path d="M0 -7 Q 0 0 7 0 Q 0 0 0 7 Q 0 0 -7 0 Q 0 0 0 -7 Z" fill="#facc15" />
          <circle cx="0" cy="0" r="1.5" fill="#ffffff" />
          <animateTransform attributeName="transform" type="translate" values="215,135; 215,125; 215,135" dur="3.2s" repeatCount="indefinite" />
        </g>
        <g transform="translate(85, 260)">
          <path d="M0 -5 Q 0 0 5 0 Q 0 0 0 5 Q 0 0 -5 0 Q 0 0 0 -5 Z" fill="#38bdf8" />
          <circle cx="0" cy="0" r="1.2" fill="#ffffff" />
          <animateTransform attributeName="transform" type="translate" values="85,260; 85,252; 85,260" dur="2.4s" repeatCount="indefinite" />
        </g>
      </g>

      {/* Breathing Keyframes */}
      <style>{`
        @keyframes hijabStudentBreathing {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-4.5px) scale(1.008);
          }
        }
      `}</style>
    </g>
  );
};
