import React from 'react';

/**
 * Komponen Vektor Resmi Garuda Pancasila untuk Lambang Negara & Watermark Kartu Ujian
 * Dirancang khusus dengan proporsi resmi (Sayap 17, Ekor 8, Pangkal Ekor 19, Leher 45, Perisai 5 Sila & Pita Bhinneka Tunggal Ika)
 */

export interface GarudaSvgProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  tintColor?: string;
  watermarkMode?: boolean;
}

export const GARUDA_SVG_PATHS = `
  <!-- Kepala & Paruh Garuda (Menghadap Kanan) -->
  <g id="garuda-head">
    <!-- Jengger & Mahkota Bulu Kepala -->
    <path d="M 245,65 C 248,55 255,48 266,45 C 275,42 284,46 290,52 C 283,56 278,61 275,67 C 282,66 290,68 296,73 C 288,77 282,82 279,88 C 287,88 295,92 300,98 C 293,101 286,104 282,109 C 275,102 268,98 260,95 C 255,85 249,75 245,65 Z" fill="currentColor" />
    <!-- Paruh Garuda Menghadap Kanan -->
    <path d="M 276,82 C 290,83 306,86 318,95 C 314,99 308,103 300,105 C 291,107 282,107 274,106 C 270,98 272,90 276,82 Z" fill="currentColor" />
    <path d="M 278,92 C 288,93 298,96 307,101 C 297,103 286,103 277,101 Z" fill="#ffffff" opacity="0.3" />
    <!-- Mata Garuda -->
    <circle cx="272" cy="78" r="4.5" fill="currentColor" />
    <circle cx="273" cy="77" r="1.8" fill="#ffffff" />
    <!-- Bulu Leher (45 Helai Lambang Tahun Kemerdekaan) -->
    <path d="M 235,95 C 245,98 255,105 260,115 C 265,125 268,138 270,150 C 255,150 242,145 232,135 C 230,120 232,107 235,95 Z" fill="currentColor" />
    <path d="M 230,105 C 220,115 212,130 210,145 C 222,148 235,148 248,146 C 245,132 238,118 230,105 Z" fill="currentColor" />
  </g>

  <!-- Sayap Kiri Garuda (17 Helai Bulu) -->
  <g id="garuda-left-wing">
    <!-- Bulu Primer & Sekunder Bagian Kiri -->
    <path d="M 215,135 C 190,110 150,75 105,48 C 102,56 104,66 112,78 C 85,60 60,45 35,32 C 34,42 39,54 50,68 C 28,54 12,42 0,30 C 2,42 9,56 22,72 C 5,61 -2,54 -10,48 C -6,62 3,78 18,96 C 5,88 0,83 -6,79 C -2,94 9,112 28,130 C 14,124 8,121 2,118 C 9,134 23,152 46,170 C 32,165 24,162 18,160 C 27,176 44,195 72,212 C 58,208 50,206 44,205 C 55,221 76,238 106,252 C 92,250 82,249 76,249 C 90,264 114,278 145,288 C 132,287 122,287 116,288 C 134,301 160,311 192,317 C 205,270 214,215 215,135 Z" fill="currentColor" />
    <path d="M 205,150 C 170,140 130,120 90,95 C 105,120 130,150 165,175 C 135,160 105,145 78,128 C 95,155 125,185 162,208 C 132,196 106,184 84,171 C 105,200 138,226 178,245 C 152,238 128,230 108,221 C 132,248 168,268 205,280 Z" fill="currentColor" opacity="0.85" />
  </g>

  <!-- Sayap Kanan Garuda (17 Helai Bulu) -->
  <g id="garuda-right-wing">
    <!-- Bulu Primer & Sekunder Bagian Kanan -->
    <path d="M 285,135 C 310,110 350,75 395,48 C 398,56 396,66 388,78 C 415,60 440,45 465,32 C 466,42 461,54 450,68 C 472,54 488,42 500,30 C 498,42 491,56 478,72 C 495,61 502,54 510,48 C 506,62 497,78 482,96 C 495,88 500,83 506,79 C 502,94 491,112 472,130 C 486,124 492,121 498,118 C 491,134 477,152 454,170 C 468,165 476,162 482,160 C 473,176 456,195 428,212 C 442,208 450,206 456,205 C 445,221 424,238 394,252 C 408,250 418,249 424,249 C 410,264 386,278 355,288 C 368,287 378,287 384,288 C 366,301 340,311 308,317 C 295,270 286,215 285,135 Z" fill="currentColor" />
    <path d="M 295,150 C 330,140 370,120 410,95 C 395,120 370,150 335,175 C 365,160 395,145 422,128 C 405,155 375,185 338,208 C 368,196 394,184 416,171 C 395,200 362,226 322,245 C 348,238 372,230 392,221 C 368,248 332,268 295,280 Z" fill="currentColor" opacity="0.85" />
  </g>

  <!-- Pangkal Ekor (19 Helai) & Ekor Utama (8 Helai) -->
  <g id="garuda-tail">
    <!-- Pangkal Ekor (19 Bulu) -->
    <path d="M 215,325 C 225,315 240,310 250,310 C 260,310 275,315 285,325 C 280,345 270,360 250,365 C 230,360 220,345 215,325 Z" fill="currentColor" opacity="0.9" />
    <!-- 8 Helai Bulu Ekor Panjang Mengembang ke Bawah -->
    <path d="M 235,360 C 230,380 220,405 200,430 C 215,426 225,418 232,408 C 228,425 220,442 208,458 C 224,452 235,442 242,428 C 240,446 236,464 228,480 C 242,472 250,458 250,440 C 250,458 258,472 272,480 C 264,464 260,446 258,428 C 265,442 276,452 292,458 C 280,442 272,425 268,408 C 275,418 285,426 300,430 C 280,405 270,380 265,360 Z" fill="currentColor" />
    <!-- Garis Tekstur Bulu Ekor -->
    <path d="M 250,365 L 250,450" stroke="#ffffff" stroke-width="2.5" opacity="0.25" />
    <path d="M 240,368 C 236,395 226,425 214,445" stroke="#ffffff" stroke-width="2" opacity="0.2" />
    <path d="M 260,368 C 264,395 274,425 286,445" stroke="#ffffff" stroke-width="2" opacity="0.2" />
  </g>

  <!-- Cakar Garuda Mencengkeram Pita -->
  <g id="garuda-talons">
    <!-- Cakar Kiri -->
    <path d="M 195,385 C 190,378 185,372 178,375 C 172,378 174,386 180,392 C 185,397 192,400 198,398 C 202,396 202,390 195,385 Z" fill="currentColor" />
    <path d="M 188,382 C 182,374 175,370 170,374 C 166,378 168,386 175,392 C 180,396 186,397 190,393 Z" fill="currentColor" />
    <!-- Cakar Kanan -->
    <path d="M 305,385 C 310,378 315,372 322,375 C 328,378 326,386 320,392 C 315,397 308,400 302,398 C 298,396 298,390 305,385 Z" fill="currentColor" />
    <path d="M 312,382 C 318,374 325,370 330,374 C 334,378 332,386 325,392 C 320,396 314,397 310,393 Z" fill="currentColor" />
  </g>

  <!-- Pita Bhinneka Tunggal Ika -->
  <g id="garuda-ribbon">
    <!-- Lekukan Pita Putih / Terang -->
    <path d="M 120,405 C 150,390 200,385 250,385 C 300,385 350,390 380,405 C 375,418 360,422 340,416 C 300,406 270,403 250,403 C 230,403 200,406 160,416 C 140,422 125,418 120,405 Z" fill="#ffffff" stroke="currentColor" stroke-width="2.5" />
    <!-- Lipatan Ujung Kiri Pita -->
    <path d="M 120,405 L 98,395 C 102,408 100,422 92,432 L 122,420 L 126,408 Z" fill="#ffffff" stroke="currentColor" stroke-width="2" />
    <path d="M 98,395 L 92,432 L 112,416 Z" fill="currentColor" opacity="0.3" />
    <!-- Lipatan Ujung Kanan Pita -->
    <path d="M 380,405 L 402,395 C 398,408 400,422 408,432 L 378,420 L 374,408 Z" fill="#ffffff" stroke="currentColor" stroke-width="2" />
    <path d="M 402,395 L 408,432 L 388,416 Z" fill="currentColor" opacity="0.3" />
    <!-- Teks Semboyan: BHINNEKA TUNGGAL IKA -->
    <text x="250" y="399" font-family="'Times New Roman', serif, 'Arial Black', sans-serif" font-size="11.5" font-weight="900" fill="#1e293b" text-anchor="middle" letter-spacing="2.8">BHINNEKA TUNGGAL IKA</text>
  </g>

  <!-- PERISAI PANCASILA (Di Dada Garuda) -->
  <g id="garuda-shield">
    <!-- Garis Luar & Bingkai Jantung Perisai -->
    <path d="M 250,152 C 295,152 322,175 322,230 C 322,282 285,325 250,345 C 215,325 178,282 178,230 C 178,175 205,152 250,152 Z" fill="#ffffff" stroke="currentColor" stroke-width="6.5" />
    <path d="M 250,156 C 291,156 316,177 316,228 C 316,277 282,318 250,338 C 218,318 184,277 184,228 C 184,177 209,156 250,156 Z" fill="none" stroke="currentColor" stroke-width="2" />

    <!-- Pembagian 4 Kuadran Perisai -->
    <!-- Garis Tengah Khatulistiwa (Tebal Hitam Lambang Indonesia di Khatulistiwa) -->
    <rect x="180" y="238" width="140" height="7.5" fill="currentColor" />

    <!-- Kuadran Kiri Atas: Kepala Banteng (Merah / Berlatar) -->
    <path d="M 250,156 L 186,168 C 185,188 185,212 185,238 L 250,238 Z" fill="currentColor" opacity="0.12" />
    <!-- Simbol Kepala Banteng -->
    <g transform="translate(216, 198) scale(0.65)">
      <path d="M 0,-15 C -8,-25 -25,-26 -35,-15 C -30,-10 -22,-12 -18,-5 C -25,2 -20,18 0,22 C 20,18 25,2 18,-5 C 22,-12 30,-10 35,-15 C 25,-26 8,-25 0,-15 Z" fill="currentColor" />
      <circle cx="-6" cy="4" r="2.2" fill="#ffffff" />
      <circle cx="6" cy="4" r="2.2" fill="#ffffff" />
    </g>

    <!-- Kuadran Kanan Atas: Pohon Beringin (Putih / Berlatar Bersih) -->
    <g transform="translate(284, 198) scale(0.68)">
      <!-- Rimbun Beringin -->
      <path d="M 0,-24 C -12,-24 -20,-16 -18,-6 C -26,-4 -28,8 -20,14 C -15,18 -8,18 0,18 C 8,18 15,18 20,14 C 28,8 26,-4 18,-6 C 20,-16 12,-24 0,-24 Z" fill="currentColor" />
      <!-- Batang & Akar Gantung Beringin -->
      <path d="M -4,14 L -4,24 L 4,24 L 4,14 Z" fill="currentColor" />
      <path d="M -12,12 L -12,22 M 12,12 L 12,22" stroke="currentColor" stroke-width="2" />
    </g>

    <!-- Kuadran Kiri Bawah: Rantai Emas -->
    <g transform="translate(216, 282) scale(0.65)">
      <circle cx="-14" cy="0" r="7" fill="none" stroke="currentColor" stroke-width="3" />
      <rect x="-8" y="-6" width="16" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="3" />
      <circle cx="14" cy="0" r="7" fill="none" stroke="currentColor" stroke-width="3" />
      <path d="M -10,-10 L 10,10 M -10,10 L 10,-10" stroke="currentColor" stroke-width="2" opacity="0.6" />
    </g>

    <!-- Kuadran Kanan Bawah: Padi dan Kapas -->
    <g transform="translate(284, 282) scale(0.65)">
      <!-- Tangkai Padi (Kiri tangkai kuadran) -->
      <path d="M -6,18 C -14,6 -15,-8 -12,-20" fill="none" stroke="currentColor" stroke-width="3" />
      <circle cx="-13" cy="-16" r="3.2" fill="currentColor" />
      <circle cx="-16" cy="-8" r="3.2" fill="currentColor" />
      <circle cx="-16" cy="0" r="3.2" fill="currentColor" />
      <circle cx="-13" cy="8" r="3.2" fill="currentColor" />
      <!-- Tangkai Kapas (Kanan tangkai kuadran) -->
      <path d="M 4,18 C 12,6 13,-8 10,-20" fill="none" stroke="currentColor" stroke-width="3" />
      <circle cx="12" cy="-16" r="4.2" fill="currentColor" opacity="0.75" />
      <circle cx="15" cy="-7" r="4.2" fill="currentColor" opacity="0.75" />
      <circle cx="14" cy="2" r="4.2" fill="currentColor" opacity="0.75" />
    </g>

    <!-- Perisai Kecil Tengah Berwarna Hitam: Bintang Emas (Sila Pertama) -->
    <path d="M 250,215 C 265,215 274,222 274,239 C 274,256 262,270 250,277 C 238,270 226,256 226,239 C 226,222 235,215 250,215 Z" fill="currentColor" />
    <!-- Bintang Emas 5 Sudut -->
    <polygon points="250,225 253,235 264,235 255,242 258,252 250,246 242,252 245,242 236,235 247,235" fill="#fef08a" stroke="#ca8a04" stroke-width="0.8" />
  </g>
`;

/**
 * Komponen SVG Garuda Pancasila React
 */
export const GarudaPancasilaSvg: React.FC<GarudaSvgProps> = ({
  className = 'w-full h-full text-slate-800',
  tintColor,
  watermarkMode = false,
  ...props
}) => {
  return (
    <svg
      viewBox="-15 20 530 470"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        color: tintColor,
        ...props.style,
      }}
      aria-label="Lambang Garuda Pancasila Republik Indonesia"
      {...props}
      dangerouslySetInnerHTML={{ __html: GARUDA_SVG_PATHS }}
    />
  );
};

/**
 * Menghasilkan string HTML/SVG lengkap untuk disisipkan ke berkas export/cetak HTML mandiri
 */
export function getGarudaSvgHtmlString(options?: {
  color?: string;
  opacity?: number;
  width?: string;
  height?: string;
}): string {
  const color = options?.color || '#334155';
  const opacity = options?.opacity !== undefined ? options.opacity : 0.11;
  const width = options?.width || '45mm';
  const height = options?.height || '45mm';

  return `
    <div class="ktp-garuda-watermark" style="color: ${color}; opacity: ${opacity};">
      <svg viewBox="-15 20 530 470" class="ktp-garuda-svg" fill="currentColor" preserveAspectRatio="xMidYMid meet">
        ${GARUDA_SVG_PATHS}
      </svg>
    </div>
  `.trim();
}
