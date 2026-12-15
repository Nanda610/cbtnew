import { Participant, InstitutionSettings } from '@/src/types/cbt.ts';
import { DEFAULT_STAMP_DATA_URL, DEFAULT_SIGNATURE_DATA_URL } from './StudentLoginCardModal.tsx';
import { GarudaPancasilaSvg, GARUDA_SVG_PATHS } from './GarudaPancasila.tsx';
import { STAFF_ID_CARD_CSS } from './idCardStyle.ts';

export interface StudentCardOptions {
  examTitle: string;
  watermarkMode?: 'garuda' | 'custom' | 'off';
  customWatermarkUrl?: string;
  watermarkOpacity?: number;
  token?: string;
  showToken?: boolean;
}

const QR_PATHS = `
  <path d="M0,0 h12 v12 h-12 z M2,2 v8 h8 v-8 z M4,4 h4 v4 h-4 z" fill="#0f172a" />
  <path d="M20,0 h12 v12 h-12 z M22,2 v8 h8 v-8 z M24,4 h4 v4 h-4 z" fill="#0f172a" />
  <path d="M0,20 h12 v12 h-12 z M2,22 v8 h8 v-8 z M4,24 h4 v4 h-4 z" fill="#0f172a" />
  <path d="M14,2 h4 v4 h-4 z M14,10 h4 v4 h-4 z M18,6 h4 v4 h-4 z M14,18 h4 v4 h-4 z M22,14 h4 v4 h-4 z M26,18 h4 v4 h-4 z M20,22 h4 v4 h-4 z M28,26 h4 v4 h-4 z M16,26 h4 v4 h-4 z" fill="#0f172a" />
`;

/**
 * Builds printable student login cards using the exact same visual language,
 * sizing, and print stylesheet as the staff/teacher ID cards.
 */
export function buildStudentIdCardHtml(
  settings: InstitutionSettings,
  participants: Participant[],
  options: StudentCardOptions
): string {
  const perPage = 8;
  const pages: Participant[][] = [];
  for (let i = 0; i < participants.length; i += perPage) {
    pages.push(participants.slice(i, i + perPage));
  }

  const watermarkHtml =
    options.watermarkMode === 'custom' && options.customWatermarkUrl
      ? `<div class="staff-card-header" style="position:absolute;inset:0;background:none;border:none;display:flex;align-items:center;justify-content:center;opacity:${(options.watermarkOpacity ?? 10) / 100};pointer-events:none;">
           <img src="${options.customWatermarkUrl}" alt="Watermark" style="max-width:60mm;max-height:40mm;object-fit:contain;" />
         </div>`
      : '';

  const pagesHtml = pages
    .map((pageParticipants, pageIdx) => {
      const cardsHtml = pageParticipants
        .map((p, cardIdx) => {
          const overallIdx = pageIdx * perPage + cardIdx + 1;
          const headerStyle =
            'background-color: #1e1b4b !important; background: linear-gradient(135deg, #1e1b4b 0%, #0f766e 55%, #0f172a 100%) !important; border-bottom: 2px solid #2dd4bf !important;';
          const badgeStyle = 'background-color: #0d9488 !important; color: #ffffff !important;';

          return `
          <div class="staff-card-wrapper staff-idcard-print-unit">
            <div class="staff-cut-line">
              <span>✂ GARIS POTONG KARTU PESERTA</span>
              <span>#${overallIdx}</span>
            </div>

            <div class="staff-card" style="position:relative;">
              ${watermarkHtml}
              <div class="staff-card-header" style="${headerStyle}">
                <div class="staff-header-left">
                  ${
                    settings.logo_url
                      ? `<img src="${settings.logo_url}" class="staff-logo-img" alt="Logo" />`
                      : `<div class="staff-logo-fallback">CBT</div>`
                  }
                  <div class="staff-header-text">
                    <div class="staff-header-event">${options.examTitle} • NPSN ${settings.school_npsn || '20519114'}</div>
                    <div class="staff-header-school">${settings.school_name}</div>
                    <div class="staff-header-sub">${settings.school_city || 'Pasuruan'} • Tahun Pelajaran ${settings.academic_year || '2026/2027'}</div>
                  </div>
                </div>
                <div class="staff-garuda-box">
                  <svg viewBox="-15 20 530 470" class="staff-garuda-svg">${GARUDA_SVG_PATHS}</svg>
                </div>
              </div>

              <div class="staff-sub-ribbon">
                <span>┌ KARTU PESERTA UJIAN</span>
                <span style="color:#ffffff !important; font-weight:900;">NO: ${p.exam_number}</span>
                <span>SEC-01 ┐</span>
              </div>

              <div class="staff-body">
                <div class="staff-photo-col">
                  <div class="staff-photo-box" style="border-color: #2dd4bf;">
                    ${
                      p.photo_url
                        ? `<img src="${p.photo_url}" class="staff-photo-img" alt="${p.full_name}" />`
                        : `<div class="staff-photo-placeholder">
                            <div class="staff-user-icon">👤</div>
                            <div class="staff-photo-lbl">PAS FOTO 3X4</div>
                            <div class="staff-photo-sublbl">Belum Ada Foto</div>
                          </div>`
                    }
                    <div class="staff-role-badge" style="${badgeStyle}">PESERTA</div>
                  </div>
                </div>

                <div class="staff-info-col">
                  <div class="staff-info-block">
                    <div class="staff-lbl">NAMA LENGKAP PESERTA:</div>
                    <div class="staff-val-name">${p.full_name}</div>
                  </div>

                  <div class="staff-grid-two">
                    <div>
                      <div class="staff-lbl">NOMOR PESERTA:</div>
                      <div class="staff-val-mono">${p.exam_number}</div>
                    </div>
                    <div>
                      <div class="staff-lbl">KELAS:</div>
                      <div class="staff-val">${p.class_name}</div>
                    </div>
                  </div>

                  <div class="staff-info-block">
                    <div class="staff-lbl">MATA PELAJARAN:</div>
                    <div class="staff-subject-badge">${options.examTitle}</div>
                  </div>

                  <div class="staff-pin-row">
                    <div>
                      <div class="staff-lbl">${options.showToken ? 'TOKEN UJIAN:' : 'NISN:'}</div>
                      <div class="staff-val-pin">${options.showToken ? `🔑 ${options.token || '—'}` : `🆔 ${p.nisn || '—'}`}</div>
                    </div>
                    <div class="staff-qr-box" title="Kartu login peserta">
                      <svg viewBox="0 0 32 32" class="staff-qr-svg">${QR_PATHS}</svg>
                    </div>
                  </div>
                </div>
              </div>

              <div class="staff-footer">
                <div class="staff-footer-left">
                  <div class="staff-footer-date">Ditetapkan di ${
                    settings.headmaster_city_date && settings.headmaster_city_date !== 'Jakarta, Mei 2026'
                      ? settings.headmaster_city_date
                      : `${settings.school_city || 'Pasuruan'}, Mei 2026`
                  }</div>
                  <div class="staff-footer-role">Kepala ${settings.school_name}</div>
                </div>

                <div class="staff-sign-box">
                  <img src="${settings.signature_url || DEFAULT_SIGNATURE_DATA_URL}" class="staff-signature-img" alt="TTD" />
                  <div class="staff-sign-info">
                    <div class="staff-head-name">${settings.headmaster_name || 'Drs. H. Bambang Sudiro, M.Pd.'}</div>
                    <div class="staff-head-nip">NIP. ${settings.headmaster_nip || '19710514 199702 1 003'}</div>
                  </div>
                  <img src="${settings.stamp_url || DEFAULT_STAMP_DATA_URL}" class="staff-stamp-img" alt="Stempel" />
                </div>
              </div>
            </div>
          </div>`;
        })
        .join('\n');

      return `
      <div class="a4-page staff-grid-8">
        ${cardsHtml}
      </div>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cetak Kartu Peserta Ujian CBT - ${settings.school_name}</title>
  <style>
    ${STAFF_ID_CARD_CSS}
  </style>
</head>
<body>
  <div class="print-bar">
    <div>
      <strong>Cetak Kartu Peserta Ujian CBT (Standar Presisi A4)</strong>
      <div style="font-size: 11px; opacity: 0.8;">Desain seragam dengan ID Card Staff &amp; Guru • 8 kartu per lembar A4</div>
    </div>
    <button onclick="window.print()">🖨️ Cetak Sekarang / Simpan PDF</button>
  </div>

  <div class="page-container">
    ${pagesHtml}
  </div>
</body>
</html>`;
}
