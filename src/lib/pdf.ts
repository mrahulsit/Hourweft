import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface PdfEntryRow {
  id: string;
  workDate: Date;
  description: string;
  hours: number;
  remarks: string | null;
}

function formatDayShort(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}-${mm}-${date.getFullYear()}`;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function buildPdfBuffer(
  month: number,
  year: number,
  employeeName: string,
  entries: PdfEntryRow[]
): Buffer {
  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(37, 99, 235);
  doc.text('WorkLog', margin, 22);

  doc.setFontSize(14);
  doc.setTextColor(30, 41, 59);
  doc.text('Monthly Timesheet', pageWidth - margin, 22, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Employee: ${employeeName || 'N/A'}`, margin, 34);
  doc.text(
    `Month: ${MONTH_NAMES[month - 1]} ${year}`,
    pageWidth - margin,
    34,
    { align: 'right' }
  );

  const totalHours = entries.reduce((sum, e) => sum + Number(e.hours || 0), 0);
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text(
    `Total Hours: ${Number(totalHours.toFixed(2))}`,
    pageWidth - margin,
    40,
    { align: 'right' }
  );

  const sorted = [...entries].sort((a, b) => a.workDate.getTime() - b.workDate.getTime());

  autoTable(doc, {
    startY: 48,
    head: [['Date', 'Work Description', 'Hours', 'Remarks']],
    body: sorted.map((e) => [
      formatDayShort(e.workDate),
      e.description,
      Number(e.hours).toFixed(2),
      e.remarks || '',
    ]),
    foot: [['Total', '', Number(totalHours.toFixed(2)), '']],
    theme: 'grid',
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: 'bold',
    },
    footStyles: {
      fillColor: [226, 232, 240],
      textColor: [30, 41, 59],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 28 },
      1: { cellWidth: 95 },
      2: { cellWidth: 25, halign: 'right' },
      3: { cellWidth: 'auto' },
    },
  });

  if (entries.length === 0) {
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('No entries for this month.', margin, 60);
  }

  const dataUri = doc.output('arraybuffer');
  return Buffer.from(dataUri);
}
