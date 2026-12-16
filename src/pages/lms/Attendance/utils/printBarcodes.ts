import type { AttendanceRecord, TraineeRecord } from '../types';

/**
 * Generates deterministic bar widths for an SVG barcode string.
 */
export function generateBarcodeBars(code: string): Array<{ x: number; w: number }> {
  const bars: Array<{ x: number; w: number }> = [];
  let cursor = 8;

  // Start guard bars
  bars.push({ x: cursor, w: 2 });
  cursor += 4;
  bars.push({ x: cursor, w: 1 });
  cursor += 3;
  bars.push({ x: cursor, w: 2 });
  cursor += 5;

  for (let i = 0; i < code.length; i++) {
    const charCode = code.charCodeAt(i);
    const pattern = [
      (charCode % 3) + 1,
      ((charCode >> 1) % 2) + 1,
      ((charCode >> 2) % 3) + 1,
      ((charCode >> 3) % 2) + 1,
    ];
    for (let j = 0; j < pattern.length; j++) {
      const width = pattern[j];
      if (j % 2 === 0) {
        bars.push({ x: cursor, w: width });
      }
      cursor += width + 1;
    }
  }

  // End guard bars
  bars.push({ x: cursor, w: 2 });
  cursor += 4;
  bars.push({ x: cursor, w: 1 });
  cursor += 3;
  bars.push({ x: cursor, w: 2 });

  return bars;
}

export function buildBarcodeSvgMarkup(code: string, height = 56): string {
  const bars = generateBarcodeBars(code);
  const last = bars[bars.length - 1];
  const totalWidth = last ? last.x + last.w + 10 : 220;
  const rects = bars
    .map((bar) => `<rect x="${bar.x}" y="0" width="${bar.w}" height="${height}" fill="#0e1a35" />`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${height + 18}" width="${totalWidth}" height="${height + 18}">
    ${rects}
    <text x="${totalWidth / 2}" y="${height + 14}" text-anchor="middle" font-family="monospace" font-size="11" font-weight="600" fill="#0e1a35" letter-spacing="1.5">${code}</text>
  </svg>`;
}

export function openPrintableBarcodeSheet(trainees: TraineeRecord[]): boolean {
  const valid = trainees.filter((t) => Boolean(t.barcode));
  if (valid.length === 0) return false;

  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) return false;

  const cardsHtml = valid
    .map(
      (t) => `
      <div class="card">
        <div class="card-top">
          <span class="brand">YAZAKI · DOJO 2.0</span>
          <span class="batch">${t.batch}</span>
        </div>
        <div class="name">${t.name}</div>
        <div class="meta">${t.traineeId} · ${t.department}</div>
        <div class="meta-sub">${t.plant}</div>
        <div class="barcode-wrap">
          ${buildBarcodeSvgMarkup(t.barcode ?? '', 52)}
        </div>
      </div>`
    )
    .join('');

  printWindow.document.write(`<!doctype html>
<html>
<head>
  <title>DOJO 2.0 — Trainee Barcode Sheet</title>
  <style>
    * { box-sizing: border-box; font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    body { margin: 24px; color: #0e1a35; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0e1a35; padding-bottom: 10px; margin-bottom: 20px; }
    .header h1 { font-size: 16px; margin: 0; }
    .header span { font-size: 12px; color: #64748b; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
    .card { border: 1px solid #cbd5e1; border-radius: 12px; padding: 14px 16px; page-break-inside: avoid; }
    .card-top { display: flex; justify-content: space-between; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #d1151a; margin-bottom: 6px; }
    .batch { color: #334155; }
    .name { font-size: 15px; font-weight: 700; margin-bottom: 2px; }
    .meta { font-size: 12px; color: #334155; font-weight: 500; }
    .meta-sub { font-size: 11px; color: #64748b; margin-bottom: 10px; }
    .barcode-wrap { display: flex; justify-content: center; padding-top: 8px; border-top: 1px dashed #e2e8f0; }
    @media print { body { margin: 12px; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>YAZAKI DOJO 2.0 — Trainee Barcode Assignment Sheet</h1>
    <span>Total Labels: ${valid.length} · Printed ${new Date().toLocaleString()}</span>
  </div>
  <div class="grid">${cardsHtml}</div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
  printWindow.document.close();
  return true;
}

export function downloadBarcodeSvg(trainee: TraineeRecord): boolean {
  if (!trainee.barcode) return false;
  const svg = buildBarcodeSvgMarkup(trainee.barcode, 64);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${trainee.traineeId}-${trainee.barcode}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}

export function exportAttendanceCsv(records: AttendanceRecord[]): void {
  const headers = [
    'Trainee ID',
    'Trainee Name',
    'Batch',
    'Plant',
    'Department',
    'Date',
    'Check-in Time',
    'Attendance Status',
  ];

  const rows = records.map((r) => [
    r.traineeId,
    r.traineeName,
    r.batch,
    r.plant,
    r.department,
    r.date,
    r.checkInTime,
    r.status,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `DOJO-Attendance-Register-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function openPrintableAttendanceRegister(records: AttendanceRecord[]): boolean {
  const printWindow = window.open('', '_blank', 'width=960,height=720');
  if (!printWindow) return false;

  const rowsHtml = records
    .map(
      (r) => `
      <tr>
        <td><strong>${r.traineeId}</strong></td>
        <td>${r.traineeName}</td>
        <td>${r.batch}</td>
        <td>${r.department}</td>
        <td>${r.date}</td>
        <td>${r.checkInTime}</td>
        <td><span class="status status-${r.status.toLowerCase()}">${r.status}</span></td>
      </tr>`
    )
    .join('');

  printWindow.document.write(`<!doctype html>
<html>
<head>
  <title>DOJO 2.0 — Attendance Register</title>
  <style>
    * { box-sizing: border-box; font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    body { margin: 24px; color: #0e1a35; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0e1a35; padding-bottom: 10px; margin-bottom: 18px; }
    h1 { font-size: 16px; margin: 0; }
    .meta { font-size: 12px; color: #64748b; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; }
    th { background: #f8fafc; font-weight: 600; color: #475569; }
    .status { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; }
    .status-present { background: #ecfdf5; color: #047857; }
    .status-absent { background: #fef2f2; color: #b91c1c; }
    .status-pending { background: #fff7ed; color: #c2410c; }
  </style>
</head>
<body>
  <div class="header">
    <h1>YAZAKI DOJO 2.0 — Attendance Register Report</h1>
    <span class="meta">Records: ${records.length} · Generated ${new Date().toLocaleString()}</span>
  </div>
  <table>
    <thead>
      <tr>
        <th>Trainee ID</th>
        <th>Trainee Name</th>
        <th>Batch</th>
        <th>Department</th>
        <th>Date</th>
        <th>Check-in Time</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
  printWindow.document.close();
  return true;
}
