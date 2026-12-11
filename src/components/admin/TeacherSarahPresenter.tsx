import React from 'react';

export interface TeacherSarahPresenterProps {
  isSpeaking: boolean;
  eyeBlink: boolean;
  mouthOpen: boolean;
  activePose?: 'welcome' | 'pointing' | 'clasped' | 'tablet' | 'auto';
  schoolName?: string;
  enableBreath?: boolean;
}

/**
 * AI Digital Human Presenter — Ibu Guru Sarah, S.Pd. (Pengawas & Guru Pemandu CBT)
 * Karakter Pemandu Ujian Virtual Wanita Dewasa 90% fotorealistik,
 * mengenakan hijab modern elegan (sage/navy), blazer dinas guru rapi dengan ID Card Pengawas Ujian,
 * kacamata berbingkai tipis emas elegan, anatomi proporsional tubuh manusia nyata,
 * kedipan mata alami, sinkronisasi gerak bibir, dan gestur mendidik yang hangat.
 */
export const TeacherSarahPresenter: React.FC<TeacherSarahPresenterProps> = ({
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
    <g className="teacher-sarah-presenter-root">
      <defs>
        {/* ================================================================= */}
        {/* 1. REALISTIC ADULT INDONESIAN SKIN TONE & FACIAL CONTOURS         */}
        {/* ================================================================= */}
        <linearGradient id="sarahSkinBase" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#fdf0e9" />
          <stop offset="40%" stopColor="#f8dacb" />
          <stop offset="80%" stopColor="#ebbcaa" />
          <stop offset="100%" stopColor="#dc9f8c" />
        </linearGradient>

        <radialGradient id="sarahFaceContour" cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor="#fff8f3" stopOpacity="0.85" />
          <stop offset="65%" stopColor="#f8dacb" stopOpacity="0.3" />
          <stop offset="88%" stopColor="#d1927e" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#af6f5b" stopOpacity="0.9" />
        </radialGradient>

        <radialGradient id="sarahCheekBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fb7185" stopOpacity="0.3" />
          <stop offset="60%" stopColor="#f43f5e" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#f8dacb" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="sarahNeckShadow" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#965241" />
          <stop offset="45%" stopColor="#bc7664" />
          <stop offset="100%" stopColor="#f4c8b8" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 2. ELEGANT EMERALD / SAGE GREEN HIJAB FOR TEACHER                */}
        {/* ================================================================= */}
        <linearGradient id="sarahHijabFabric" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="30%" stopColor="#115e59" />
          <stop offset="70%" stopColor="#134e4a" />
          <stop offset="100%" stopColor="#042f2e" />
        </linearGradient>

        <linearGradient id="sarahHijabHighlight" x1="0%" y1="0%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#14b8a6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="sarahHijabFolds" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#042f2e" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#0f766e" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#042f2e" stopOpacity="0.8" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 3. FORMAL TEACHER BLAZER (TEACHER NAVY & GOLD ACCENT)            */}
        {/* ================================================================= */}
        <linearGradient id="teacherBlazerNavy" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="40%" stopColor="#0f172a" />
          <stop offset="85%" stopColor="#020617" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        <linearGradient id="teacherBlazerLapel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="60%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        <linearGradient id="goldExamPin" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>

        {/* Lanyard Pengawas */}
        <linearGradient id="cbtLanyard" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>

        {/* ================================================================= */}
        {/* 4. REALISTIC IRIS WITH GENTLE INTELLECTUAL GAZE                  */}
        {/* ================================================================= */}
        <radialGradient id="sarahIris" cx="42%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#18181b" />
          <stop offset="35%" stopColor="#3f271d" />
          <stop offset="70%" stopColor="#5c3826" />
          <stop offset="90%" stopColor="#2e1910" />
        </radialGradient>

        {/* ================================================================= */}
        {/* 5. HOLOGRAM STAGE PEDESTAL                                       */}
        {/* ================================================================= */}
        <radialGradient id="sarahStageGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#0f766e" stopOpacity="0.4" />
          <stop offset="80%" stopColor="#042f2e" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ----------------------------------------------------------------- */}
      {/* HOLOGRAM PEDESTAL RINGS                                            */}
      {/* ----------------------------------------------------------------- */}
      <g transform="translate(140, 452)">
        <ellipse cx="0" cy="0" rx="78" ry="14" fill="url(#sarahStageGlow)" />
        <ellipse cx="0" cy="0" rx="84" ry="15" fill="none" stroke="#2dd4bf" strokeWidth="1.2" strokeDasharray="6 4" opacity="0.75">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="20s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="0" cy="0" rx="60" ry="10" fill="none" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 3" opacity="0.6">
          <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="14s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="0" cy="0" rx="36" ry="6" fill="#020617" opacity="0.8" />
      </g>

      {/* ----------------------------------------------------------------- */}
      {/* FULL BODY MAIN RIG: HEAD-TO-BODY RATIO 1:7.5 (HUMAN REALISTIC)     */}
      {/* ----------------------------------------------------------------- */}
      <g
        className="sarah-fullbody"
        style={{
          transformOrigin: '140px 450px',
          animation: enableBreath ? 'sarahBreath 4s ease-in-out infinite' : 'none',
        }}
      >
        <style>{`
          @keyframes sarahBreath {
            0%, 100% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-3.5px) scale(1.006); }
          }
          @keyframes sarahBlink {
            0%, 96%, 100% { transform: scaleY(1); }
            98% { transform: scaleY(0.08); }
          }
        `}</style>

        {/* =============================================================== */}
        {/* FEET & POLISHED FORMAL HEELS                                     */}
        {/* =============================================================== */}
        <g id="sarahFeet">
          {/* Left Foot & Shoe */}
          <g transform="translate(120, 428)">
            <ellipse cx="0" cy="18" rx="11" ry="5.5" fill="#090d16" />
            <path d="M-9 14 L-9 19 Q0 22 9 19 L9 14 Q0 16 -9 14 Z" fill="#0f172a" />
            <path d="M-7 15 Q0 13 7 15" stroke="#475569" strokeWidth="0.8" fill="none" opacity="0.6" />
          </g>
          {/* Right Foot & Shoe */}
          <g transform="translate(160, 428)">
            <ellipse cx="0" cy="18" rx="11" ry="5.5" fill="#090d16" />
            <path d="M-9 14 L-9 19 Q0 22 9 19 L9 14 Q0 16 -9 14 Z" fill="#0f172a" />
            <path d="M-7 15 Q0 13 7 15" stroke="#475569" strokeWidth="0.8" fill="none" opacity="0.6" />
          </g>
        </g>

        {/* =============================================================== */}
        {/* LEGS & FORMAL LONG TAILORED SKIRT                                */}
        {/* =============================================================== */}
        <g id="sarahSkirt">
          {/* Dark Charcoal / Deep Slate Maxi Skirt */}
          <path
            d="M 112 250
               L 168 250
               L 174 430
               Q 140 435 106 430
               Z"
            fill="#0f172a"
            stroke="#1e293b"
            strokeWidth="1"
          />
          {/* Vertical Crease Folds */}
          <path d="M 130 255 L 126 430" stroke="#020617" strokeWidth="1.8" opacity="0.6" />
          <path d="M 150 255 L 154 430" stroke="#020617" strokeWidth="1.8" opacity="0.6" />
          <path d="M 140 252 L 140 432" stroke="#1e293b" strokeWidth="1.2" opacity="0.8" />
        </g>

        {/* =============================================================== */}
        {/* TORSO & TEACHER BLAZER (NAVY WITH TAILORED CUT)                  */}
        {/* =============================================================== */}
        <g id="sarahTorso">
          {/* Inner Blouse (Cream silk) */}
          <path d="M 126 128 L 154 128 L 146 210 L 134 210 Z" fill="#f8fafc" />

          {/* Blazer Body Silhouette */}
          <path
            d="M 104 140
               Q 112 130 140 130
               Q 168 130 176 140
               L 174 256
               Q 140 260 106 256
               Z"
            fill="url(#teacherBlazerNavy)"
            stroke="#334155"
            strokeWidth="1.2"
          />

          {/* Blazer Lapel Left & Right */}
          <path d="M 120 134 L 140 216 L 118 205 L 108 152 Z" fill="url(#teacherBlazerLapel)" stroke="#475569" strokeWidth="0.8" />
          <path d="M 160 134 L 140 216 L 162 205 L 172 152 Z" fill="url(#teacherBlazerLapel)" stroke="#475569" strokeWidth="0.8" />

          {/* Blazer Gold Button */}
          <circle cx="140" cy="222" r="3.2" fill="url(#goldExamPin)" stroke="#78350f" strokeWidth="0.6" />
          <circle cx="140" cy="242" r="3.2" fill="url(#goldExamPin)" stroke="#78350f" strokeWidth="0.6" />

          {/* Lanyard Pengawas Ujian CBT (Hanging down neck) */}
          <path d="M 132 132 L 138 186 L 142 186 L 148 132" fill="none" stroke="url(#cbtLanyard)" strokeWidth="3.2" strokeLinecap="round" />
          {/* ID Card Holder */}
          <g transform="translate(132, 186)">
            {/* Clip */}
            <rect x="5.5" y="-3" width="5" height="4" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.6" />
            {/* Card Pouch */}
            <rect x="0" y="1" width="16" height="24" rx="2" fill="#ffffff" stroke="#0284c7" strokeWidth="1" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.4))" />
            {/* Lanyard Header */}
            <rect x="0" y="1" width="16" height="6" rx="1" fill="#0284c7" />
            <text x="8" y="5.5" textAnchor="middle" fill="#ffffff" fontSize="3" fontWeight="900" fontFamily="sans-serif">PENGAWAS</text>
            {/* Photo Avatar */}
            <rect x="2" y="8" width="6" height="7" rx="0.8" fill="#134e4a" />
            {/* Text lines */}
            <line x1="9" y1="10" x2="14" y2="10" stroke="#0f172a" strokeWidth="0.8" />
            <line x1="9" y1="13" x2="14" y2="13" stroke="#64748b" strokeWidth="0.6" />
            <text x="8" y="22" textAnchor="middle" fill="#0369a1" fontSize="2.8" fontWeight="bold" fontFamily="sans-serif">CBT 2026</text>
          </g>

          {/* Teacher Gold Pin / Name Badge on right chest */}
          <g transform="translate(154, 158)">
            <rect x="0" y="0" width="15" height="5" rx="1" fill="#0f172a" stroke="url(#goldExamPin)" strokeWidth="0.8" />
            <text x="7.5" y="3.6" textAnchor="middle" fill="#fef08a" fontSize="2.6" fontWeight="bold" fontFamily="sans-serif">SARAH, S.Pd.</text>
          </g>
        </g>

        {/* =============================================================== */}
        {/* ARMS & GESTURES (Menunjuk / Menyambut / Tablet / Santun)         */}
        {/* =============================================================== */}
        {isPointing ? (
          /* GESTUR MENUNJUK POIN PANDUAN KE KANAN */
          <g id="sarahPointingPose">
            {/* Left Arm: Relaxed at Side holding Teacher Notebook */}
            <g transform="translate(104, 142)">
              <path d="M 0 0 Q -8 38 -6 82 L 4 82 Q 4 38 12 0 Z" fill="url(#teacherBlazerNavy)" stroke="#334155" strokeWidth="1" />
              {/* Hand */}
              <g transform="translate(-8, 80)">
                <ellipse cx="6" cy="6" rx="5" ry="7" fill="url(#sarahSkinBase)" />
                {/* Blue Teacher Binder */}
                <rect x="-8" y="2" width="14" height="20" rx="1.5" fill="#0369a1" stroke="#0284c7" strokeWidth="0.8" transform="rotate(-15)" />
                <rect x="-6" y="5" width="10" height="4" rx="0.5" fill="#ffffff" transform="rotate(-15)" />
              </g>
            </g>

            {/* Right Arm: Raised and Pointing towards right (Presentation material) */}
            <g transform="translate(172, 142)">
              {/* Upper arm */}
              <path d="M 0 0 Q 16 18 36 26 L 38 18 Q 16 10 8 -4 Z" fill="url(#teacherBlazerNavy)" stroke="#334155" strokeWidth="1" />
              {/* Forearm angled up pointing */}
              <path d="M 36 26 Q 54 22 72 10 L 70 2 Q 52 14 38 18 Z" fill="url(#teacherBlazerNavy)" stroke="#334155" strokeWidth="1" />
              {/* Hand with pointing index finger */}
              <g transform="translate(72, 6)">
                {/* Wrist */}
                <ellipse cx="0" cy="0" rx="4" ry="4" fill="url(#sarahSkinBase)" />
                {/* Palm */}
                <ellipse cx="5" cy="-1" rx="5" ry="4" fill="url(#sarahSkinBase)" />
                {/* Index finger pointing right */}
                <path d="M 8 -2 L 18 -5 Q 20 -5 18 -2 L 9 0 Z" fill="url(#sarahSkinBase)" stroke="#dc9f8c" strokeWidth="0.6" />
                {/* Folded other fingers */}
                <path d="M 6 1 Q 10 2 8 5 Q 5 6 4 3 Z" fill="url(#sarahSkinBase)" />
                <path d="M 5 3 Q 9 4 7 7 Q 4 7 3 5 Z" fill="url(#sarahSkinBase)" />
                {/* Pointing Laser / Focus Ring */}
                <circle cx="21" cy="-4" r="3.5" fill="#2dd4bf" opacity="0.8" className="animate-ping" />
                <circle cx="21" cy="-4" r="2" fill="#ffffff" />
              </g>
            </g>
          </g>
        ) : isWelcome ? (
          /* GESTUR MENYAMBUT (KEDUA TANGAN TERBUKA RAMAH) */
          <g id="sarahWelcomePose">
            {/* Left Arm open */}
            <g transform="translate(104, 142)">
              <path d="M 0 0 Q -18 20 -28 46 L -20 50 Q -10 24 8 0 Z" fill="url(#teacherBlazerNavy)" stroke="#334155" strokeWidth="1" />
              <g transform="translate(-26, 48)">
                <ellipse cx="0" cy="4" rx="5.5" ry="6.5" fill="url(#sarahSkinBase)" transform="rotate(25)" />
                <path d="M -4 2 Q -8 10 -4 14" stroke="#dc9f8c" strokeWidth="0.8" fill="none" />
              </g>
            </g>
            {/* Right Arm open */}
            <g transform="translate(172, 142)">
              <path d="M 0 0 Q 18 20 28 46 L 20 50 Q 10 24 -8 0 Z" fill="url(#teacherBlazerNavy)" stroke="#334155" strokeWidth="1" />
              <g transform="translate(26, 48)">
                <ellipse cx="0" cy="4" rx="5.5" ry="6.5" fill="url(#sarahSkinBase)" transform="rotate(-25)" />
                <path d="M 4 2 Q 8 10 4 14" stroke="#dc9f8c" strokeWidth="0.8" fill="none" />
              </g>
            </g>
          </g>
        ) : isTablet ? (
          /* GESTUR MEMEGANG TABLET PENGAWAS CBT */
          <g id="sarahTabletPose">
            {/* Left Hand Holding Tablet */}
            <g transform="translate(112, 150)">
              <path d="M 0 0 Q 4 36 18 56 L 26 50 Q 14 32 8 0 Z" fill="url(#teacherBlazerNavy)" stroke="#334155" strokeWidth="1" />
            </g>
            {/* Right Hand Holding Tablet edge */}
            <g transform="translate(166, 150)">
              <path d="M 0 0 Q -4 36 -18 56 L -26 50 Q -14 32 -8 0 Z" fill="url(#teacherBlazerNavy)" stroke="#334155" strokeWidth="1" />
            </g>
            {/* CBT Exam Tablet Screen */}
            <g transform="translate(122, 192)">
              <rect x="0" y="0" width="36" height="24" rx="2.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" filter="drop-shadow(0 4px 10px rgba(14,165,233,0.4))" />
              <rect x="2" y="2" width="32" height="20" rx="1.5" fill="#0284c7" />
              <text x="18" y="9" textAnchor="middle" fill="#ffffff" fontSize="3.8" fontWeight="bold" fontFamily="sans-serif">CBT MONITOR</text>
              <rect x="4" y="12" width="24" height="2" rx="0.5" fill="#e0f2fe" />
              <rect x="4" y="16" width="18" height="2" rx="0.5" fill="#38bdf8" />
              <circle cx="28" cy="17" r="2" fill="#22c55e" />
            </g>
          </g>
        ) : (
          /* GESTUR SANTUN / SIKAP SIAP (TANGAN BERSILANG RAPI DI DEPAN) */
          <g id="sarahClaspedPose">
            <g transform="translate(108, 142)">
              <path d="M 0 0 Q 12 34 26 58 L 34 52 Q 20 30 10 0 Z" fill="url(#teacherBlazerNavy)" stroke="#334155" strokeWidth="1" />
            </g>
            <g transform="translate(170, 142)">
              <path d="M 0 0 Q -12 34 -26 58 L -34 52 Q -20 30 -10 0 Z" fill="url(#teacherBlazerNavy)" stroke="#334155" strokeWidth="1" />
            </g>
            <g transform="translate(140, 198)">
              <ellipse cx="0" cy="0" rx="9" ry="6.5" fill="url(#sarahSkinBase)" />
              <path d="M -6 -2 Q 0 4 6 -2" stroke="#dc9f8c" strokeWidth="0.8" fill="none" />
            </g>
          </g>
        )}

        {/* =============================================================== */}
        {/* NECK & THROAT CONTOUR                                            */}
        {/* =============================================================== */}
        <g id="sarahNeck">
          <path d="M 132 108 L 148 108 L 146 128 L 134 128 Z" fill="url(#sarahNeckShadow)" />
          {/* Collar Bone highlight */}
          <path d="M 130 128 Q 140 134 150 128" stroke="#f8dacb" strokeWidth="1.2" fill="none" opacity="0.6" />
        </g>

        {/* =============================================================== */}
        {/* HIJAB DRAPE (BACKGROUND / SHOULDER WRAP)                         */}
        {/* =============================================================== */}
        <g id="sarahHijabChestDrape">
          {/* Emerald / Teal Soft Draped Fabric across chest and shoulders */}
          <path
            d="M 112 118
               Q 140 136 168 118
               L 164 162
               Q 140 178 116 162
               Z"
            fill="url(#sarahHijabFabric)"
            stroke="#042f2e"
            strokeWidth="0.8"
          />
          {/* Flowing fold lines */}
          <path d="M 120 126 Q 140 152 160 126" stroke="url(#sarahHijabHighlight)" strokeWidth="1.4" fill="none" opacity="0.7" />
          <path d="M 124 138 Q 140 162 156 138" stroke="url(#sarahHijabFolds)" strokeWidth="1.2" fill="none" opacity="0.8" />
        </g>

        {/* =============================================================== */}
        {/* HEAD & BEAUTIFUL INTELLECTUAL ADULT FACE (90% HUMAN REALISTIC)   */}
        {/* =============================================================== */}
        <g id="sarahHead">
          {/* Outer Hijab Head Oval */}
          <path
            d="M 140 38
               C 114 38 106 60 106 84
               C 106 108 114 126 140 126
               C 166 126 174 108 174 84
               C 174 60 166 38 140 38 Z"
            fill="url(#sarahHijabFabric)"
            stroke="#042f2e"
            strokeWidth="1.2"
          />
          {/* Hijab Top Sheen */}
          <path
            d="M 124 44 Q 140 40 156 44"
            stroke="url(#sarahHijabHighlight)"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />

          {/* Ciput Inner Hijab Band (Deep charcoal) */}
          <path
            d="M 124 64 Q 140 60 156 64 L 158 69 Q 140 65 122 69 Z"
            fill="#0f172a"
          />

          {/* Realistic Face Oval (Jawline & Cheekbones) */}
          <path
            d="M 123 66
               C 120 78 121 96 127 106
               C 133 114 140 118 140 118
               C 140 118 147 114 153 106
               C 159 96 160 78 157 66
               Q 140 61 123 66 Z"
            fill="url(#sarahSkinBase)"
            stroke="#d1927e"
            strokeWidth="0.8"
          />

          {/* Soft Facial Contour & Ambient Glow */}
          <path
            d="M 123 66
               C 120 78 121 96 127 106
               C 133 114 140 118 140 118
               C 140 118 147 114 153 106
               C 159 96 160 78 157 66
               Q 140 61 123 66 Z"
            fill="url(#sarahFaceContour)"
          />

          {/* Cheek Blushes (Warm, healthy educator glow) */}
          <circle cx="128" cy="94" r="6" fill="url(#sarahCheekBlush)" />
          <circle cx="152" cy="94" r="6" fill="url(#sarahCheekBlush)" />

          {/* ------------------------------------------------------------- */}
          {/* EYEBROWS: NATURAL & DEFINED (SOFT ARCH)                        */}
          {/* ------------------------------------------------------------- */}
          <g id="sarahEyebrows">
            <path d="M 125 73 Q 131 70 136 72" stroke="#271b14" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <path d="M 155 73 Q 149 70 144 72" stroke="#271b14" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          </g>

          {/* ------------------------------------------------------------- */}
          {/* EYES: GENTLE, SHINING, WITH REALISTIC BLINK ANIMATION         */}
          {/* ------------------------------------------------------------- */}
          <g id="sarahEyes">
            {/* Left Eye */}
            <g transform="translate(131, 79)">
              <g style={{ transformOrigin: '0px 0px', transform: eyeBlink ? 'scaleY(0.08)' : 'scaleY(1)' }}>
                {/* Sclera */}
                <path d="M -6 0 Q 0 -4.5 6 0 Q 0 4.5 -6 0 Z" fill="#ffffff" stroke="#c48a77" strokeWidth="0.5" />
                {/* Iris */}
                <circle cx="0.5" cy="0" r="3.2" fill="url(#sarahIris)" />
                {/* Pupil */}
                <circle cx="0.5" cy="0" r="1.4" fill="#09090b" />
                {/* Catchlight */}
                <circle cx="-0.4" cy="-1" r="0.9" fill="#ffffff" />
                <circle cx="1.4" cy="1" r="0.4" fill="#ffffff" opacity="0.8" />
                {/* Eyelash line */}
                <path d="M -7 -0.5 Q 0 -5 7 -0.5" stroke="#1c1917" strokeWidth="1.2" strokeLinecap="round" fill="none" />
              </g>
            </g>

            {/* Right Eye */}
            <g transform="translate(149, 79)">
              <g style={{ transformOrigin: '0px 0px', transform: eyeBlink ? 'scaleY(0.08)' : 'scaleY(1)' }}>
                {/* Sclera */}
                <path d="M -6 0 Q 0 -4.5 6 0 Q 0 4.5 -6 0 Z" fill="#ffffff" stroke="#c48a77" strokeWidth="0.5" />
                {/* Iris */}
                <circle cx="-0.5" cy="0" r="3.2" fill="url(#sarahIris)" />
                {/* Pupil */}
                <circle cx="-0.5" cy="0" r="1.4" fill="#09090b" />
                {/* Catchlight */}
                <circle cx="-1.4" cy="-1" r="0.9" fill="#ffffff" />
                <circle cx="0.4" cy="1" r="0.4" fill="#ffffff" opacity="0.8" />
                {/* Eyelash line */}
                <path d="M -7 -0.5 Q 0 -5 7 -0.5" stroke="#1c1917" strokeWidth="1.2" strokeLinecap="round" fill="none" />
              </g>
            </g>
          </g>

          {/* ------------------------------------------------------------- */}
          {/* ELEGANT INTELLECTUAL GOLD WIRE RIM EYEGLASSES                  */}
          {/* ------------------------------------------------------------- */}
          <g id="sarahGlasses" opacity="0.95">
            {/* Left Frame */}
            <rect x="123" y="73.5" width="14" height="11" rx="3.5" fill="none" stroke="#eab308" strokeWidth="0.9" />
            <rect x="124" y="74.5" width="12" height="9" rx="2.5" fill="#38bdf8" fillOpacity="0.08" />
            {/* Glare */}
            <line x1="125" y1="76" x2="133" y2="82" stroke="#ffffff" strokeWidth="0.6" opacity="0.6" />
            {/* Right Frame */}
            <rect x="143" y="73.5" width="14" height="11" rx="3.5" fill="none" stroke="#eab308" strokeWidth="0.9" />
            <rect x="144" y="74.5" width="12" height="9" rx="2.5" fill="#38bdf8" fillOpacity="0.08" />
            {/* Glare */}
            <line x1="145" y1="76" x2="153" y2="82" stroke="#ffffff" strokeWidth="0.6" opacity="0.6" />
            {/* Bridge */}
            <path d="M 137 78 Q 140 76.5 143 78" stroke="#eab308" strokeWidth="1" fill="none" />
          </g>

          {/* ------------------------------------------------------------- */}
          {/* NOSE: SLENDER NOSE BRIDGE & NATURAL SHADING                    */}
          {/* ------------------------------------------------------------- */}
          <g id="sarahNose">
            <path d="M 140 76 L 140 92 Q 138 95 137 96 L 143 96 Q 142 95 140 92" stroke="#bf7b67" strokeWidth="0.6" fill="none" opacity="0.8" />
            <ellipse cx="140" cy="95.5" rx="2.2" ry="1" fill="#c7826f" opacity="0.7" />
          </g>

          {/* ------------------------------------------------------------- */}
          {/* MOUTH & LIPS: ELEGANT ROSE LIPS & SPEECH SYNC                  */}
          {/* ------------------------------------------------------------- */}
          <g id="sarahLips" transform="translate(140, 105)">
            {isSpeaking && mouthOpen ? (
              /* Lip-sync Open Mouth when Speaking */
              <g>
                {/* Lip base */}
                <ellipse cx="0" cy="0" rx="4.8" ry="3.4" fill="#9f1239" />
                {/* Upper teeth */}
                <rect x="-3" y="-2.5" width="6" height="2" rx="0.5" fill="#ffffff" />
                {/* Tongue tip */}
                <ellipse cx="0" cy="1.6" rx="2.6" ry="1.2" fill="#fb7185" />
                {/* Lip contours */}
                <path d="M -5.5 0 Q 0 -3.2 5.5 0 Q 0 3.8 -5.5 0 Z" fill="none" stroke="#be123c" strokeWidth="0.8" />
              </g>
            ) : (
              /* Polite Smiling Closed Lips */
              <g>
                <path d="M -5 -0.5 Q 0 -2.4 5 -0.5 Q 0 2.2 -5 -0.5 Z" fill="#e11d48" opacity="0.9" />
                {/* Smile curve */}
                <path d="M -5.5 -0.6 Q 0 0.8 5.5 -0.6" stroke="#9f1239" strokeWidth="0.8" fill="none" />
                {/* Lip gloss catchlight */}
                <ellipse cx="0" cy="0.8" rx="2" ry="0.6" fill="#ffffff" opacity="0.45" />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};
