import type { Student } from '../types/student';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function printStudentCard(student: Student): void {
  const sid = escapeHtml(String(student.sid));
  const sname = escapeHtml(student.sname || '-');
  const phone = escapeHtml(student.phone || '-');

  const photoHtml = student.image
    ? `<img src="${student.image}" alt="${sname}" class="photo-img" />`
    : `<div class="photo-placeholder">
         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" width="28" height="28">
           <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
         </svg>
       </div>`;

  const html = `<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <title>บัตรนักเรียน - ${sid}</title>
    <style>
      @page {
        size: 85.6mm 53.98mm;
        margin: 0;
      }

      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }

      html, body {
        width: 85.6mm;
        height: 53.98mm;
        font-family: "Sarabun", "Noto Sans Thai", "Segoe UI", Tahoma, sans-serif;
        background: #ffffff;
        overflow: hidden;
      }

      .card {
        width: 85.6mm;
        height: 53.98mm;
        background: #ffffff;
        display: flex;
        flex-direction: column;
        position: relative;
        overflow: hidden;
        border: 0.25mm solid #cbd5e1;
      }

      .header {
        background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%);
        color: #ffffff;
        padding: 2.6mm 4mm 2.2mm;
        text-align: center;
        position: relative;
      }

      .header-title {
        font-size: 11.5pt;
        font-weight: 700;
        letter-spacing: 0.2px;
        line-height: 1.2;
      }

      .header-sub {
        font-size: 6.5pt;
        font-weight: 500;
        opacity: 0.92;
        margin-top: 0.5mm;
        letter-spacing: 0.3px;
      }

      .body {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 3.5mm;
        padding: 2.8mm 4mm 3.2mm;
        background: #ffffff;
        position: relative;
        z-index: 1;
      }

      .photo-frame {
        width: 21mm;
        height: 27mm;
        border-radius: 2mm;
        border: 0.45mm solid #2563eb;
        overflow: hidden;
        flex-shrink: 0;
        background: #eff6ff;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .photo-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .photo-placeholder {
        color: #93c5fd;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
      }

      .details {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2mm;
      }

      .field {
        display: flex;
        flex-direction: column;
      }

      .label {
        font-size: 6.5pt;
        font-weight: 600;
        color: #1d4ed8;
        line-height: 1.2;
      }

      .value {
        font-size: 8.8pt;
        font-weight: 700;
        color: #0f172a;
        line-height: 1.25;
        word-break: break-word;
      }

      .value.mono {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 9.2pt;
        letter-spacing: 0.3px;
      }

      .footer-bar {
        height: 3.2mm;
        background: linear-gradient(90deg, #1e3a8a 0%, #2563eb 65%, #60a5fa 100%);
        position: relative;
      }

      .footer-wave {
        position: absolute;
        right: 0;
        bottom: 3.2mm;
        width: 28mm;
        height: 6mm;
        background: linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(37, 99, 235, 0.18));
        border-top-left-radius: 100%;
        pointer-events: none;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="header">
        <div class="header-title">วิทยาลัยเทคนิคระยอง</div>
        <div class="header-sub">บัตรประจำตัวนักเรียน / นักศึกษา (STUDENT ID CARD)</div>
      </div>

      <div class="body">
        <div class="photo-frame">
          ${photoHtml}
        </div>
        <div class="details">
          <div class="field">
            <span class="label">รหัสนักเรียน</span>
            <span class="value mono">${sid}</span>
          </div>
          <div class="field">
            <span class="label">ชื่อ-สกุล</span>
            <span class="value">${sname}</span>
          </div>
          <div class="field">
            <span class="label">เบอร์โทร</span>
            <span class="value">${phone}</span>
          </div>
        </div>
      </div>

      <div class="footer-wave"></div>
      <div class="footer-bar"></div>
    </div>
  </body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return;
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  const triggerPrint = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 1000);
  };

  // รอให้รูปภาพโหลดเสร็จก่อนสั่งพิมพ์
  const img = iframeDoc.querySelector('img');
  if (img && !img.complete) {
    img.onload = triggerPrint;
    img.onerror = triggerPrint;
  } else {
    setTimeout(triggerPrint, 150);
  }
}
