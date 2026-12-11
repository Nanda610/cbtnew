import type { Question, OptionKey } from '../types/cbt.ts';

/**
 * Indonesian Linguistics Engine (Standar Ahli Bahasa Indonesia & EYD V)
 * 
 * Mengubah teks soal ujian, rumus, satuan, singkatan, dan angka menjadi naskah
 * ujaran baku berintonasi alami, tegas, jernih, dan tidak robotik.
 */

/**
 * Konversi angka bulat (1-999) ke kata bahasa Indonesia baku
 */
export function indonesianNumberToWords(num: number): string {
  if (isNaN(num)) return '';
  if (num < 0) return 'minus ' + indonesianNumberToWords(-num);
  if (num === 0) return 'nol';

  const units = [
    '',
    'satu',
    'dua',
    'tiga',
    'empat',
    'lima',
    'enam',
    'tujuh',
    'delapan',
    'sembilan',
    'sepuluh',
    'sebelas',
  ];

  if (num <= 11) return units[num];
  if (num < 20) return units[num - 10] + ' belas';
  if (num < 100) {
    const tens = Math.floor(num / 10);
    const rem = num % 10;
    return units[tens] + ' puluh' + (rem > 0 ? ' ' + units[rem] : '');
  }
  if (num === 100) return 'seratus';
  if (num < 200) return 'seratus ' + indonesianNumberToWords(num - 100);
  if (num < 1000) {
    const hundreds = Math.floor(num / 100);
    const rem = num % 100;
    return units[hundreds] + ' ratus' + (rem > 0 ? ' ' + indonesianNumberToWords(rem) : '');
  }
  return String(num);
}

/**
 * Normalisasi ejaan baku, singkatan EYD, istilah akademik, dan satuan ilmiah
 * agar tidak dibaca seperti robot atau salah eja oleh TTS.
 */
export function normalizeLinguisticSpelling(rawText: string): string {
  if (!rawText) return '';

  let text = rawText;

  // 1. Bersihkan tag HTML atau format markup
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ');
  text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ');
  text = text.replace(/<br\s*\/?>/gi, ', ');
  text = text.replace(/<\/p>/gi, '. ');
  text = text.replace(/<\/div>/gi, '. ');
  text = text.replace(/<[^>]+>/g, ' ');

  // Entitas HTML
  text = text.replace(/&nbsp;/gi, ' ');
  text = text.replace(/&amp;/gi, ' dan ');
  text = text.replace(/&lt;/gi, ' kurang dari ');
  text = text.replace(/&gt;/gi, ' lebih dari ');
  text = text.replace(/&quot;/gi, ' ');
  text = text.replace(/&#39;/gi, "'");

  // Markdown symbols
  text = text.replace(/[*_#~`]/g, '');

  // 2. Normalisasi titik-titik isian kalimat rumpang (blank fills)
  // Mencegah TTS mengeja "titik titik titik titik..." secara robotik
  text = text.replace(/\.{2,}|_{2,}|…/g, ', titik-titik, ');

  // 3. Normalisasi Mata Uang Rupiah (Rp) & Angka Ribuan Bahasa Indonesia (misal 15.000 -> 15000 agar dibaca lima belas ribu, bukan lima belas titik nol nol nol)
  text = text.replace(/Rp\.?\s*(\d{1,3}(?:\.\d{3})+|\d+)(?:,00|\.\-)?/gi, (_m, numStr) => {
    const cleanNum = numStr.replace(/\./g, '');
    return `${cleanNum} rupiah`;
  });
  // Angka ribuan bertitik standar Indonesia (contoh: 1.500, 25.000, 1.000.000)
  text = text.replace(/\b(\d{1,3})\.(\d{3})\.(\d{3})\b/g, '$1$2$3');
  text = text.replace(/\b(\d{1,3})\.(\d{3})\b/g, '$1$2');

  // 4. Normalisasi Pecahan Matematika Umum
  text = text.replace(/\b1\/2\b/g, 'setengah');
  text = text.replace(/\b1\/3\b/g, 'sepertiga');
  text = text.replace(/\b2\/3\b/g, 'dua pertiga');
  text = text.replace(/\b1\/4\b/g, 'seperempat');
  text = text.replace(/\b3\/4\b/g, 'tiga perempat');
  text = text.replace(/\b(\d+)\/(\d+)\b/g, '$1 per $2');

  // 5. Rumus Kimia Umum agar dibaca tepat oleh Guru IPA/Bahasa
  text = text.replace(/\bH2O\b|\bH₂O\b/g, 'H dua O');
  text = text.replace(/\bCO2\b|\bCO₂\b/g, 'C O dua');
  text = text.replace(/\bO2\b|\bO₂\b/g, 'O dua');
  text = text.replace(/\bN2\b|\bN₂\b/g, 'N dua');
  text = text.replace(/\bH2SO4\b/g, 'H dua S O empat');
  text = text.replace(/\bNaCl\b/g, 'N a C l');

  // 6. Normalisasi Satuan Ilmiah, Kecepatan, Suhu, dan Besaran Fisika
  text = text.replace(/(\d+)\s*km\/jam/gi, '$1 kilometer per jam');
  text = text.replace(/(\d+)\s*km\/h/gi, '$1 kilometer per jam');
  text = text.replace(/(\d+)\s*m\/s\^2/gi, '$1 meter per detik kuadrat');
  text = text.replace(/(\d+)\s*m\/s²/gi, '$1 meter per detik kuadrat');
  text = text.replace(/(\d+)\s*m\/s/gi, '$1 meter per detik');
  text = text.replace(/(\d+)\s*km\^2/gi, '$1 kilometer persegi');
  text = text.replace(/(\d+)\s*km²/gi, '$1 kilometer persegi');
  text = text.replace(/(\d+)\s*m\^2/gi, '$1 meter persegi');
  text = text.replace(/(\d+)\s*m²/gi, '$1 meter persegi');
  text = text.replace(/(\d+)\s*cm\^2/gi, '$1 sentimeter persegi');
  text = text.replace(/(\d+)\s*cm²/gi, '$1 sentimeter persegi');
  text = text.replace(/(\d+)\s*mm\^2/gi, '$1 milimeter persegi');
  text = text.replace(/(\d+)\s*mm²/gi, '$1 milimeter persegi');
  text = text.replace(/(\d+)\s*m\^3/gi, '$1 meter kubik');
  text = text.replace(/(\d+)\s*m³/gi, '$1 meter kubik');
  text = text.replace(/(\d+)\s*cm\^3/gi, '$1 sentimeter kubik');
  text = text.replace(/(\d+)\s*cm³/gi, '$1 sentimeter kubik');
  text = text.replace(/(\d+)\s*°C/gi, '$1 derajat Celsius');
  text = text.replace(/(\d+)\s*°F/gi, '$1 derajat Fahrenheit');
  text = text.replace(/(\d+)\s*°/g, '$1 derajat');
  text = text.replace(/(\d+)\s*%/g, '$1 persen');
  text = text.replace(/(\d+)\s*kg\b/gi, '$1 kilogram');
  text = text.replace(/(\d+)\s*gram\b/gi, '$1 gram');
  text = text.replace(/(\d+)\s*gr\b/gi, '$1 gram');
  text = text.replace(/(\d+)\s*mg\b/gi, '$1 miligram');
  text = text.replace(/(\d+)\s*km\b/gi, '$1 kilometer');
  text = text.replace(/(\d+)\s*cm\b/gi, '$1 sentimeter');
  text = text.replace(/(\d+)\s*mm\b/gi, '$1 milimeter');
  text = text.replace(/(\d+)\s*liter\b/gi, '$1 liter');
  text = text.replace(/(\d+)\s*mL\b/gi, '$1 mililiter');
  text = text.replace(/(\d+)\s*ml\b/gi, '$1 mililiter');
  text = text.replace(/(\d+)\s*Hz\b/gi, '$1 hertz');
  text = text.replace(/(\d+)\s*kHz\b/gi, '$1 kilo hertz');
  text = text.replace(/(\d+)\s*MHz\b/gi, '$1 mega hertz');
  text = text.replace(/(\d+)\s*GHz\b/gi, '$1 giga hertz');
  text = text.replace(/(\d+)\s*kWh\b/gi, '$1 kilo watt jam');
  text = text.replace(/(\d+)\s*kW\b/gi, '$1 kilo watt');
  text = text.replace(/(\d+)\s*kJ\b/gi, '$1 kilo joule');
  text = text.replace(/(\d+)\s*J\b/g, '$1 joule');
  text = text.replace(/(\d+)\s*Pa\b/g, '$1 pascal');
  text = text.replace(/(\d+)\s*atm\b/gi, '$1 atmosfer');
  text = text.replace(/(\d+)\s*N\b/g, '$1 newton');
  text = text.replace(/(\d+)\s*V\b/g, '$1 volt');

  // 7. Singkatan Resmi Bahasa Indonesia (EYD Edisi V)
  text = text.replace(/\bNo\.\s*(\d+)/gi, 'Nomor $1');
  text = text.replace(/\bNo\.\s*/gi, 'Nomor ');
  text = text.replace(/\bno\.\s*(\d+)/gi, 'nomor $1');
  text = text.replace(/\bno\.\s*/gi, 'nomor ');
  text = text.replace(/\bNomor\s*:\s*/gi, 'Nomor ');

  text = text.replace(/\bdll\.?/gi, 'dan lain-lain');
  text = text.replace(/\bdsb\.?/gi, 'dan sebagainya');
  text = text.replace(/\bdst\.?/gi, 'dan seterusnya');
  text = text.replace(/\bdkk\.?/gi, 'dan kawan-kawan');
  text = text.replace(/\bhlm\.?\s*(\d+)/gi, 'halaman $1');
  text = text.replace(/\bhlm\.?/gi, 'halaman');
  text = text.replace(/\bhal\.?\s*(\d+)/gi, 'halaman $1');
  text = text.replace(/\bs\.d\.?|\bs\/d\b/gi, 'sampai dengan');
  text = text.replace(/\bd\/a\b/gi, 'dengan alamat');
  text = text.replace(/\ba\.n\.?/gi, 'atas nama');
  text = text.replace(/\bu\.p\.?/gi, 'untuk perhatian');
  text = text.replace(/\bttd\.?/gi, 'tertanda');
  text = text.replace(/\bcth\.?/gi, 'contohnya');
  text = text.replace(/\bmis\.?/gi, 'misalnya');
  text = text.replace(/\byaitu\s*:\s*/gi, 'yaitu, ');
  text = text.replace(/\byakni\s*:\s*/gi, 'yakni, ');
  text = text.replace(/\bvs\.?/gi, 'versus');
  text = text.replace(/\bvol\.?/gi, 'volume');

  // Gelar dan Panggilan Kehormatan
  text = text.replace(/\bDr\.\s*/g, 'Dokter ');
  text = text.replace(/\bDrs\.\s*/g, 'Doktorandus ');
  text = text.replace(/\bDra\.\s*/g, 'Doktoranda ');
  text = text.replace(/\bProf\.\s*/g, 'Profesor ');
  text = text.replace(/\bIr\.\s*/g, 'Insinyur ');
  text = text.replace(/\bK\.H\.\s*|\bKH\.\s*/g, 'Kiai Haji ');
  text = text.replace(/\bBpk\.\s*|\bBpk\s+/g, 'Bapak ');
  text = text.replace(/\bSdr\.\s*/g, 'Saudara ');
  text = text.replace(/\bSdri\.\s*/g, 'Saudari ');

  // Lembaga, Konstitusi & Akronim Nasional
  text = text.replace(/\bUUD\s*1945\b/gi, 'Undang-Undang Dasar seribu sembilan ratus empat puluh lima');
  text = text.replace(/\bUUD\b/gi, 'Undang-Undang Dasar');
  text = text.replace(/\bUU\b/gi, 'Undang-Undang');
  text = text.replace(/\bNKRI\b/gi, 'Negara Kesatuan Republik Indonesia');
  text = text.replace(/\bRI\b/g, 'Republik Indonesia');
  text = text.replace(/\bPBB\b/g, 'Perserikatan Bangsa-Bangsa');
  text = text.replace(/\bWIB\b/g, 'Waktu Indonesia Barat');
  text = text.replace(/\bWITA\b/g, 'Waktu Indonesia Tengah');
  text = text.replace(/\bWIT\b/g, 'Waktu Indonesia Timur');

  // Akronim Pendidikan & CBT (tanpa tanda hubung agar tidak dibaca "strip")
  text = text.replace(/\bCBT\b/gi, 'C B T');
  text = text.replace(/\bOSIS\b/g, 'Osis');
  text = text.replace(/\bANBK\b/gi, 'A N B K');
  text = text.replace(/\bPTS\b/g, 'P T S');
  text = text.replace(/\bPAS\b/g, 'P A S');
  text = text.replace(/\bPAT\b/g, 'P A T');
  text = text.replace(/\bUN\b/g, 'Ujian Nasional');
  text = text.replace(/\bSD\b/g, 'S D');
  text = text.replace(/\bSMP\b/g, 'S M P');
  text = text.replace(/\bSMA\b/g, 'S M A');
  text = text.replace(/\bSMK\b/g, 'S M K');
  text = text.replace(/\bSMA\/MA\b/gi, 'S M A atau Madrasah Aliyah');
  text = text.replace(/\bSMP\/MTs\b/gi, 'S M P atau Madrasah Tsanawiyah');
  text = text.replace(/\bPPKn\b|\bPKn\b/gi, 'Pendidikan Pancasila dan Kewarganegaraan');
  text = text.replace(/\bIPA\b/g, 'Ilmu Pengetahuan Alam');
  text = text.replace(/\bIPS\b/g, 'Ilmu Pengetahuan Sosial');

  // Angka Romawi Bab & Kelas
  text = text.replace(/\bBab\s+I\b/gi, 'Bab satu');
  text = text.replace(/\bBab\s+II\b/gi, 'Bab dua');
  text = text.replace(/\bBab\s+III\b/gi, 'Bab tiga');
  text = text.replace(/\bBab\s+IV\b/gi, 'Bab empat');
  text = text.replace(/\bBab\s+V\b/gi, 'Bab lima');
  text = text.replace(/\bBab\s+VI\b/gi, 'Bab enam');
  text = text.replace(/\bBab\s+VII\b/gi, 'Bab tujuh');
  text = text.replace(/\bBab\s+VIII\b/gi, 'Bab delapan');
  text = text.replace(/\bBab\s+IX\b/gi, 'Bab sembilan');
  text = text.replace(/\bBab\s+X\b/gi, 'Bab sepuluh');
  text = text.replace(/\bBab\s+XI\b/gi, 'Bab sebelas');
  text = text.replace(/\bBab\s+XII\b/gi, 'Bab dua belas');

  text = text.replace(/\bKelas\s+X\b/gi, 'Kelas sepuluh');
  text = text.replace(/\bKelas\s+XI\b/gi, 'Kelas sebelas');
  text = text.replace(/\bKelas\s+XII\b/gi, 'Kelas dua belas');

  // 8. Garis miring yang menghubungkan alternatif kata
  text = text.replace(/\bdan\/atau\b/gi, 'dan atau');
  text = text.replace(/\bpria\/wanita\b/gi, 'pria atau wanita');
  text = text.replace(/\bbenar\/salah\b/gi, 'benar atau salah');
  text = text.replace(/\bsesuai\/tidak sesuai\b/gi, 'sesuai atau tidak sesuai');
  text = text.replace(/\bya\/tidak\b/gi, 'ya atau tidak');
  text = text.replace(/\blaki-laki\/perempuan\b/gi, 'laki-laki atau perempuan');

  // 9. Tanda Kurung Berisi Angka Poin Soal (1), (2), (3)
  // Menghindari pelafalan kaku "kurung buka satu kurung tutup"
  text = text.replace(/(?:^|\n|\s)\((\d+)\)\s*/g, '. Pernyataan $1, ');
  text = text.replace(/(?:^|\n|\s)(\d+)\)\s*/g, '. Poin $1, ');

  // 10. Normalisasi titik dua (:) menjadi jeda koma agar guru bahasa berhenti sejenak sebelum rincian
  text = text.replace(/\s*:\s*/g, ', ');

  // 11. Rapikan spasi ganda dan tanda baca berulang
  text = text.replace(/,\s*,+/g, ', ');
  text = text.replace(/\.\s*\.+/g, '. ');
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

/**
 * Konversi rumus LaTeX dan notasi matematika ilmiah ke lafal tutur Indonesia formal
 */
export function convertLatexToIndonesianSpeech(rawText: string): string {
  if (!rawText) return '';

  let text = rawText;

  // Bersihkan penanda blok LaTeX
  text = text.replace(/\$\$/g, ' ');
  text = text.replace(/\$/g, ' ');

  // Rumus umum
  text = text.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, ' $1 per $2, ');
  text = text.replace(/\\sqrt\{([^}]+)\}/g, ' akar dari $1 ');
  text = text.replace(/\\sqrt\[([^\]]+)\]\{([^}]+)\}/g, ' akar pangkat $1 dari $2 ');
  text = text.replace(/\\int_\{([^}]+)\}\^\{([^}]+)\}/g, ' integral dari $1 sampai $2 ');
  text = text.replace(/\\lim_\{([^}]+)\}/g, ' limit $1 ');
  text = text.replace(/\\to/g, ' mendekati ');
  text = text.replace(/\\det/g, ' determinan ');
  text = text.replace(/\\le/g, ' kurang dari atau sama dengan ');
  text = text.replace(/\\ge/g, ' lebih dari atau sama dengan ');
  text = text.replace(/\\ne/g, ' tidak sama dengan ');
  text = text.replace(/\\approx/g, ' mendekati kira-kira ');
  text = text.replace(/\\times/g, ' dikali ');
  text = text.replace(/\\cdot/g, ' kali ');
  text = text.replace(/\\pm/g, ' plus minus ');
  text = text.replace(/\\implies/g, ' menghasilkan ');
  text = text.replace(/\\in/g, ' anggota ');
  text = text.replace(/\\mathbb\{R\}/g, ' bilangan real ');

  // Operator aritmetika (aman terhadap kata ulang bahasa Indonesia bergaris hubung)
  text = text.replace(/\s*=\s*/g, ' sama dengan ');
  text = text.replace(/(\d+)\s*\+\s*(\d+)/g, '$1 ditambah $2');
  text = text.replace(/(\d+)\s*-\s*(\d+)/g, '$1 dikurangi $2');
  text = text.replace(/(^|\s)-\s*(\d+)/g, '$1minus $2');
  text = text.replace(/(\d+),(\d+)/g, '$1 koma $2');
  text = text.replace(/\s*%/g, ' persen ');

  // Trigonometri
  text = text.replace(/\\sin\^2/g, ' sinus kuadrat ');
  text = text.replace(/\\cos\^2/g, ' kosinus kuadrat ');
  text = text.replace(/\\tan\^2/g, ' tangen kuadrat ');
  text = text.replace(/\\sin/g, ' sinus ');
  text = text.replace(/\\cos/g, ' kosinus ');
  text = text.replace(/\\tan/g, ' tangen ');

  // Huruf Yunani
  text = text.replace(/\\theta/g, ' theta ');
  text = text.replace(/\\lambda/g, ' lambda ');
  text = text.replace(/\\pi/g, ' pi ');
  text = text.replace(/\\alpha/g, ' alfa ');
  text = text.replace(/\\beta/g, ' beta ');
  text = text.replace(/\\eta/g, ' eta ');
  text = text.replace(/\\Delta/g, ' delta ');
  text = text.replace(/\\mu/g, ' mikro ');

  // Pangkat dan indeks
  text = text.replace(/\^2/g, ' kuadrat ');
  text = text.replace(/\^3/g, ' pangkat tiga ');
  text = text.replace(/\^\{([^}]+)\}/g, ' pangkat $1 ');
  text = text.replace(/\^(\d+)/g, ' pangkat $1 ');
  text = text.replace(/_\{([^}]+)\}/g, ' sub $1 ');
  text = text.replace(/_(\d+)/g, ' $1 ');

  // Bersihkan sisa backslash LaTeX
  text = text.replace(/\\([a-zA-Z]+)/g, ' $1 ');
  text = text.replace(/[{}\[\]_]/g, ' ');

  // Terapkan normalisasi ejaan menyeluruh
  return normalizeLinguisticSpelling(text);
}

/**
 * Menyesuaikan gaya kalimat tertulis kaku menjadi bahasa tutur pencerita manusia
 * yang sedang berbicara langsung kepada penonton, lengkap dengan lekuk nada tanya/cerita alami.
 */
export function ensureIndonesianIntonation(text: string): string {
  if (!text) return '';

  let trimmed = text.trim();

  // Ubah kalimat pembuka ujian yang kaku menjadi sapaan bercerita yang hangat & mengalir
  trimmed = trimmed
    .replace(/^Perhatikan\s+gambar\s+stimulus\s+([^\s.!?,]+)\s+berikut\s*[.!:]?/i, 'Coba kita amati dulu gambar $1 ini ya... ')
    .replace(/^Perhatikan\s+gambar\s+berikut\s+dengan\s+saksama\s*[.!:]?/i, 'Yuk, kita perhatikan dulu gambar ini baik-baik... ')
    .replace(/^Perhatikan\s+gambar\s+berikut\s*[.!:]?/i, 'Coba kita lihat gambar ini sebentar... ')
    .replace(/^Perhatikan\s+diagram\s+([^\s.!?,]+)\s+berikut\s*[.!:]?/i, 'Coba kita cermati diagram $1 berikut ini... ')
    .replace(/^Perhatikan\s+diagram\s+berikut\s*[.!:]?/i, 'Mari kita lihat diagram ini bersama-sama... ')
    .replace(/^Perhatikan\s+tabel\s+berikut\s*[.!:]?/i, 'Coba kita lihat data pada tabel berikut ini... ')
    .replace(/^Perhatikan\s+pernyataan[- ]pernyataan\s+berikut\s*[.!:]?/i, 'Ada beberapa poin menarik yang perlu kita simak dulu nih... ')
    .replace(/^Perhatikan\s+kutipan\s+teks\s+berikut\s*[.!:]?/i, 'Mari kita dengarkan dulu penggalan cerita berikut ini... ')
    .replace(/^Bacalah\s+teks\s+berikut\s+dengan\s+saksama\s*[.!:]?/i, 'Yuk, kita simak dulu cerita singkat berikut ini... ')
    .replace(/^Bacalah\s+kutipan\s+berikut\s*[.!:]?/i, 'Mari kita simak kutipan ini bersama-sama... ')
    .replace(/\bBerdasarkan\s+teks\s+di\s+atas\s*,/gi, 'Nah, dari cerita tadi,')
    .replace(/\bBerdasarkan\s+wacana\s+di\s+atas\s*,/gi, 'Nah, berangkat dari cerita tadi,')
    .replace(/\bBerdasarkan\s+infografis\s+([^\s,]+)\s+di\s+atas\s*,/gi, 'Nah, kalau kita lihat dari infografis $1 tadi,')
    .replace(/\bBerdasarkan\s+diagram\s+di\s+atas\s*,/gi, 'Nah, dari diagram yang kita lihat tadi,');

  // Ubah akhiran menggantung "... adalah..." atau "... yaitu..." menjadi kalimat tanya bercerita alami agar nada tidak jatuh secara mekanis
  trimmed = trimmed
    .replace(/\s+adalah\s*(?:,\s*titik-titik\s*,?|\.{1,3})?\s*$/i, '... kira-kira berapa atau yang mana ya?')
    .replace(/\s+yaitu\s*(?:,\s*titik-titik\s*,?|\.{1,3})?\s*$/i, '... kira-kira yang mana nih?')
    .replace(/,\s*titik-titik\s*,?\s*\.?$/i, '... kira-kira bagaimana kelanjutannya ya?');

  // Kata penanda kalimat tanya bahasa Indonesia
  const questionWords = [
    'apakah',
    'siapakah',
    'manakah',
    'berapakah',
    'bagaimanakah',
    'mengapakah',
    'kenapakah',
    'apa yang',
    'siapa yang',
    'mengapa',
    'bagaimana',
    'kapan',
    'di mana',
    'ke mana',
    'dari mana',
    'manakah dari',
    'berikut yang merupakan',
    'pernyataan yang benar adalah',
    'yang tidak termasuk',
    'yang bukan merupakan',
    'hitunglah',
    'tentukanlah',
    'sebutkanlah',
    'jelaskanlah',
    'kira-kira',
  ];

  const lower = trimmed.toLowerCase();
  const isQuestion = questionWords.some((qw) => lower.includes(qw));

  if (isQuestion && !trimmed.endsWith('?') && !trimmed.endsWith('.')) {
    trimmed += '?';
  } else if (isQuestion && trimmed.endsWith('.')) {
    trimmed = trimmed.slice(0, -1) + '?';
  } else if (!trimmed.endsWith('.') && !trimmed.endsWith('?') && !trimmed.endsWith('!')) {
    trimmed += '.';
  }

  return trimmed;
}

/**
 * Membangun naskah pencerita manusia (Human Storyteller Script):
 * Bukan sekadar pembaca teks ujian kaku, melainkan terasa seperti manusia yang sedang
 * bercerita langsung kepada penonton di studio rekaman.
 */
export function buildExpertQuestionSpeechScript(
  question: Question,
  questionNumber: number,
  readScope: 'ALL' | 'QUESTION_ONLY' | 'OPTIONS_ONLY' = 'ALL'
): string {
  const numberWord = indonesianNumberToWords(questionNumber) || String(questionNumber);

  // Variasi pembuka bercerita yang terasa spontan dan menyapa pendengar secara langsung
  const storytellerOpenings = [
    `Nah, teman-teman, sekarang kita masuk ke soal nomor ${numberWord} ya. Yuk, kita simak ceritanya.`,
    `Mari kita lanjutkan ke soal nomor ${numberWord}. Coba dengarkan baik-baik ya.`,
    `Sekarang kita lihat soal nomor ${numberWord} nih. Perhatikan alur ceritanya bersama-sama.`,
    `Nah, untuk soal nomor ${numberWord} ini, coba kita cermati situasinya ya.`,
  ];
  const headerPrefix =
    questionNumber === 1
      ? `Halo teman-teman, mari kita mulai dari soal nomor satu ya. Yuk, kita simak bersama.`
      : storytellerOpenings[(questionNumber - 1) % storytellerOpenings.length];

  const rawQuestionText = question.question_text || '';
  const convertedQuestion = convertLatexToIndonesianSpeech(rawQuestionText);
  const finalQuestionText = ensureIndonesianIntonation(convertedQuestion);

  // 1. Pilihan Ganda Kompleks (PG_KOMPLEKS)
  if (question.question_type === 'PG_KOMPLEKS' && question.complex_options && question.complex_options.length > 0) {
    const complexTransitions = [
      'Yang pertama, pernyataan',
      'Lalu yang kedua, pernyataan',
      'Kemudian pernyataan',
      'Dan yang terakhir, pernyataan',
    ];
    const complexList = question.complex_options
      .map((opt, idx) => {
        const cleanOpt = convertLatexToIndonesianSpeech(opt.text || '');
        const optPunct = cleanOpt.endsWith('.') ? cleanOpt : `${cleanOpt}.`;
        const lead = complexTransitions[idx] || 'Selanjutnya pernyataan';
        return `${lead} ${opt.key}... ${optPunct}`;
      })
      .join(' ');

    if (readScope === 'QUESTION_ONLY') {
      return `${headerPrefix} ${finalQuestionText}`;
    }
    if (readScope === 'OPTIONS_ONLY') {
      return `Nah, ini dia pilihan pernyataan untuk soal nomor ${numberWord} tadi. ${complexList}`;
    }
    return `${headerPrefix} ${finalQuestionText} Nah, karena ini pilihan ganda kompleks, teman-teman bisa memilih lebih dari satu jawaban yang tepat ya. Yuk kita lihat pernyataannya. ${complexList}`;
  }

  // 2. Kategori / Benar-Salah atau Sesuai-Tidak Sesuai (PG_KATEGORI)
  if (question.question_type === 'PG_KATEGORI' && question.category_statements && question.category_statements.length > 0) {
    const posLabel = (question.category_positive_label || 'Benar').toLowerCase();
    const negLabel = (question.category_negative_label || 'Salah').toLowerCase();
    const stmtList = question.category_statements
      .map((st, idx) => {
        const cleanStmt = convertLatexToIndonesianSpeech(st.statement || '');
        const stmtPunct = cleanStmt.endsWith('.') ? cleanStmt : `${cleanStmt}.`;
        const stepNumWord = indonesianNumberToWords(idx + 1);
        return `Pernyataan yang ke-${stepNumWord}... ${stmtPunct}`;
      })
      .join(' ');

    if (readScope === 'QUESTION_ONLY') {
      return `${headerPrefix} ${finalQuestionText}`;
    }
    if (readScope === 'OPTIONS_ONLY') {
      return `Mari kita cek pernyataan untuk nomor ${numberWord} ini satu per satu. ${stmtList}`;
    }
    return `${headerPrefix} ${finalQuestionText} Tugas kita adalah menentukan apakah setiap pernyataan berikut ini ${posLabel}, atau justru ${negLabel}. ${stmtList}`;
  }

  // 3. Pilihan Ganda Tunggal (A - D) dengan transisi pencerita alami (tidak monoton mengulang "Pilihan X" secara kaku)
  const optionStoryConnectors: Record<string, string> = {
    A: 'Untuk pilihan yang A,',
    B: 'Lalu kalau yang B,',
    C: 'Sementara pilihan yang C,',
    D: 'Atau pilihan yang D,',
  };

  const optionsList: string[] = [];
  (['A', 'B', 'C', 'D'] as OptionKey[]).forEach((key) => {
    const field = `option_${key.toLowerCase()}` as keyof Question;
    const text = question[field] as string;
    if (text && text.trim().length > 0) {
      const cleanOption = convertLatexToIndonesianSpeech(text);
      const punctuatedOption =
        cleanOption.endsWith('.') || cleanOption.endsWith('?') ? cleanOption : `${cleanOption}.`;
      const connector = optionStoryConnectors[key] || `Pilihan ${key},`;
      optionsList.push(`${connector} ${punctuatedOption}`);
    }
  });

  if (readScope === 'QUESTION_ONLY') {
    return `${headerPrefix} ${finalQuestionText}`;
  }

  if (readScope === 'OPTIONS_ONLY') {
    return `Nah, coba kita lihat pilihan jawaban untuk nomor ${numberWord} ya. ${optionsList.join(' ')}`;
  }

  const optionsJoined = optionsList.length > 0 ? optionsList.join(' ') : '';
  const optionsLead =
    optionsList.length > 0
      ? 'Nah, kira-kira mana jawaban yang paling tepat? Coba kita lihat pilihannya bersama-sama.'
      : '';

  return `${headerPrefix} ${finalQuestionText} ${optionsLead} ${optionsJoined}`.trim();
}
