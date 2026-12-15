// Shared ID-card print stylesheet used by both student and staff cards.
export const STAFF_ID_CARD_CSS = `    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');

    @page {
      size: 210mm 297mm;
      margin: 0;
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }

    html, body {
      width: 210mm;
      background: #0f172a;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      color: #0f172a;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .print-bar {
      position: sticky;
      top: 0;
      z-index: 9999;
      background: #090e1a;
      color: #ffffff;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 4px 20px rgba(0,0,0,0.5);
      border-bottom: 1px solid #1e293b;
    }

    .print-bar button {
      background: #4f46e5;
      color: #ffffff;
      border: none;
      padding: 8px 18px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }

    .page-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      padding: 20px 0;
    }

    /* A4 Page Layout */
    .a4-page {
      width: 210mm;
      height: 297mm;
      min-height: 297mm;
      max-height: 297mm;
      background: #ffffff;
      position: relative;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      overflow: hidden;
      box-sizing: border-box;
    }

    .a4-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }

    .staff-grid-8 {
      display: grid;
      grid-template-columns: repeat(2, 96mm);
      grid-template-rows: repeat(4, 56mm);
      column-gap: 6mm !important;
      row-gap: 10mm !important;
      gap: 10mm 6mm !important;
      padding: 12mm 6mm;
      justify-content: center;
      align-content: center;
      height: 100%;
      box-sizing: border-box;
    }

    .staff-card-wrapper, .staff-idcard-print-unit {
      position: relative;
      width: 96mm;
      height: 56mm;
      box-sizing: border-box;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
      -webkit-column-break-inside: avoid !important;
      column-gap: 6mm !important;
    }

    .staff-cut-line {
      position: absolute;
      top: -11px;
      left: 0;
      right: 0;
      display: flex;
      justify-content: space-between;
      font-size: 7px;
      font-family: monospace;
      font-weight: 700;
      color: #475569;
      letter-spacing: 0.5px;
    }

    .staff-card {
      width: 96mm;
      height: 56mm;
      border-radius: 3.5mm;
      border: 1.5px solid #cbd5e1;
      background-color: #ffffff;
      color: #0f172a;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .staff-card-header {
      padding: 5px 8px;
      display: grid;
      grid-template-columns: 1fr 8.5mm;
      align-items: center;
      gap: 6px;
      color: #ffffff;
      overflow: hidden;
      box-sizing: border-box;
    }

    .staff-header-left {
      display: grid;
      grid-template-columns: 10mm 1fr;
      align-items: center;
      gap: 6px;
      min-width: 0;
      overflow: hidden;
    }

    .staff-logo-img {
      width: 10mm;
      height: 10mm;
      max-width: 10mm;
      max-height: 10mm;
      object-fit: contain;
      border-radius: 6px;
      background: rgba(255,255,255,0.14);
      padding: 1.2px;
      border: 1px solid rgba(255,255,255,0.28);
      flex-shrink: 0;
      overflow: hidden;
    }

    .staff-logo-fallback {
      width: 10mm;
      height: 10mm;
      max-width: 10mm;
      max-height: 10mm;
      border-radius: 6px;
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.3);
      display: grid;
      place-items: center;
      font-weight: 900;
      font-size: 8px;
      color: #ffffff;
      flex-shrink: 0;
      overflow: hidden;
    }

    .staff-header-text {
      min-width: 0;
      overflow: hidden;
    }

    .staff-header-event {
      font-size: 5.5px;
      font-family: monospace;
      font-weight: 900;
      color: #fcd34d !important;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      line-height: 1;
    }

    .staff-header-school {
      font-size: 8.2px;
      font-weight: 900;
      color: #ffffff !important;
      text-transform: uppercase;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 68mm;
      line-height: 1.15;
      margin-top: 1px;
    }

    .staff-header-sub {
      font-size: 5.2px;
      font-weight: 700;
      font-family: monospace;
      color: #cbd5e1 !important;
      line-height: 1;
      margin-top: 1px;
    }

    .staff-garuda-box {
      width: 8.5mm;
      height: 8.5mm;
      max-width: 8.5mm;
      max-height: 8.5mm;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      overflow: hidden;
    }

    .staff-garuda-svg {
      width: 100%;
      height: 100%;
      color: #fcd34d !important;
      fill: currentColor;
    }

    .staff-sub-ribbon {
      background-color: #090d16 !important;
      color: #fcd34d !important;
      font-family: monospace;
      font-size: 5.5px;
      font-weight: 900;
      text-transform: uppercase;
      padding: 2.2px 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(251, 191, 36, 0.45);
      letter-spacing: 0.5px;
      overflow: hidden;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .staff-body {
      padding: 4.5px 8px;
      display: grid;
      grid-template-columns: 22mm 1fr;
      align-items: center;
      gap: 8px;
      flex: 1;
      min-height: 0;
      background-color: #ffffff;
      overflow: hidden;
      box-sizing: border-box;
    }

    .staff-photo-col {
      width: 22mm;
      height: 29.5mm;
      max-width: 22mm;
      max-height: 29.5mm;
      display: grid;
      place-items: center;
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
    }

    .staff-photo-box {
      width: 22mm;
      height: 29.5mm;
      max-width: 22mm;
      max-height: 29.5mm;
      border-radius: 9px;
      border: 2px solid #9333ea;
      background: #f1f5f9;
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
      display: grid;
      place-items: center;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.12);
    }

    .staff-photo-img {
      width: 100%;
      height: 100%;
      max-width: 100%;
      max-height: 100%;
      object-fit: cover !important;
      image-rendering: high-quality !important;
      image-rendering: -webkit-optimize-contrast !important;
      display: block;
      overflow: hidden;
    }

    .staff-photo-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 2px;
    }

    .staff-user-icon {
      font-size: 18px;
      color: #94a3b8;
    }

    .staff-photo-lbl {
      font-size: 4.8px;
      font-weight: 900;
      color: #64748b;
      text-transform: uppercase;
      margin-top: 2px;
    }

    .staff-photo-sublbl {
      font-size: 4px;
      color: #94a3b8;
    }

    .staff-role-badge {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 2.2px 0;
      text-align: center;
      font-size: 5.4px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      border-top: 1px solid rgba(255,255,255,0.35);
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .staff-info-col {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 3px;
      padding-top: 3px;
      padding-bottom: 1px;
    }

    .staff-info-block {
      line-height: 1.15;
    }

    .staff-lbl {
      font-size: 4.8px;
      font-weight: 800;
      font-family: monospace;
      color: #64748b !important;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .staff-val-name {
      font-size: 7.6px;
      font-weight: 900;
      color: #020617 !important;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 58mm;
      line-height: 1.2;
    }

    .staff-grid-two {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-top: 1px;
    }

    .staff-val-mono {
      font-family: monospace;
      font-size: 6.2px;
      font-weight: 800;
      color: #1e293b !important;
    }

    .staff-val {
      font-size: 6.2px;
      font-weight: 800;
      color: #0f172a !important;
    }

    .staff-subject-badge {
      font-size: 5.8px;
      font-weight: 800;
      font-family: monospace;
      color: #3730a3 !important;
      background-color: #eef2ff !important;
      border: 1px solid #c7d2fe !important;
      padding: 1.8px 6.5px;
      border-radius: 6px;
      display: inline-block;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 56mm;
      margin-top: 1px;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .staff-pin-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 2px;
      padding-top: 2px;
      border-top: 1px solid #e2e8f0;
    }

    .staff-val-pin {
      font-family: monospace;
      font-size: 7.2px;
      font-weight: 900;
      color: #d97706 !important;
      letter-spacing: 0.6px;
    }

    .staff-qr-box {
      width: 8.5mm;
      height: 8.5mm;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      padding: 1px;
      background: #ffffff;
      flex-shrink: 0;
    }

    .staff-qr-svg {
      width: 100%;
      height: 100%;
    }

    .staff-footer {
      background-color: #f8fafc !important;
      border-top: 1px solid #e2e8f0;
      padding: 3px 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
    }

    .staff-footer-left {
      line-height: 1.2;
    }

    .staff-footer-date {
      font-size: 4.8px;
      font-weight: 700;
      font-family: monospace;
      color: #64748b !important;
    }

    .staff-footer-role {
      font-size: 5.5px;
      font-weight: 900;
      color: #0f172a !important;
    }

    .staff-sign-box {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      min-width: 46mm;
      height: 8mm;
    }

    .staff-stamp-img {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      width: 36px;
      height: 36px;
      object-fit: contain;
      opacity: 0.82;
      mix-blend-mode: multiply;
      pointer-events: none;
      z-index: 20;
    }

    .staff-signature-img {
      height: 28px;
      object-fit: contain;
      position: relative;
      z-index: 10;
      margin-right: 5px;
    }

    .staff-sign-info {
      text-align: right;
      z-index: 10;
      line-height: 1.15;
    }

    .staff-head-name {
      font-size: 5.8px;
      font-weight: 900;
      color: #020617 !important;
      text-decoration: underline;
    }

    .staff-head-nip {
      font-size: 4.8px;
      font-weight: 700;
      font-family: monospace;
      color: #64748b !important;
      margin-top: 0.5px;
    }

    @media print {
      html, body {
        background: #ffffff !important;
        color: #0f172a !important;
        width: 210mm !important;
      }
      .print-bar {
        display: none !important;
      }
      .page-container {
        padding: 0 !important;
        gap: 0 !important;
        background: #ffffff !important;
      }
      .a4-page {
        box-shadow: none !important;
        margin: 0 !important;
        background: #ffffff !important;
        page-break-after: always;
        break-after: page;
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .a4-page:last-child {
        page-break-after: auto;
        break-after: auto;
      }
      .staff-card {
        border: 1.5px solid #cbd5e1 !important;
        background-color: #ffffff !important;
        box-shadow: none !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .staff-stamp-img {
        mix-blend-mode: multiply !important;
        opacity: 0.82 !important;
      }
    }`;
