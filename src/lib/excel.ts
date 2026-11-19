import ExcelJS from 'exceljs';
import type { Prisma } from '@prisma/client';

export interface ExcelEntryRow {
  id: string;
  workDate: Date;
  project: string;
  category: string;
  description: string;
  hours: number;
  remarks: string | null;
}

interface GroupedDay {
  date: Date;
  projectSummary: string;
  descriptions: string[];
  remarks: string[];
  totalHours: number;
}

function formatDayShort(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}-${mm}-${date.getFullYear()}`;
}

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export async function buildExcelBuffer(entries: ExcelEntryRow[]): Promise<Buffer> {
  const sorted = [...entries].sort((a, b) => a.workDate.getTime() - b.workDate.getTime());

  const grouped = new Map<string, GroupedDay>();
  for (const e of sorted) {
    const key = formatDayShort(e.workDate);
    if (!grouped.has(key)) {
      grouped.set(key, {
        date: e.workDate,
        projectSummary: '',
        descriptions: [],
        remarks: [],
        totalHours: 0,
      });
    }
    const g = grouped.get(key)!;
    g.descriptions.push(e.description);
    if (e.remarks && e.remarks.trim()) g.remarks.push(e.remarks.trim());
    g.totalHours += e.hours;
    const projectSet = new Set(g.projectSummary ? g.projectSummary.split(', ') : []);
    projectSet.add(e.project);
    g.projectSummary = [...projectSet].join(', ');
  }

  const rows: GroupedDay[] = [...grouped.values()];

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Hourweft';
  wb.created = new Date();
  const ws = wb.addWorksheet('Timesheet');

  ws.columns = [
    { header: 'Date', key: 'date', width: 16 },
    { header: 'Day of the week', key: 'day', width: 14 },
    { header: 'Task/Work Descriptions', key: 'desc', width: 60 },
    { header: 'Hours Spend', key: 'hours', width: 12 },
    { header: 'Remarks / Highlight the deliverables, issues', key: 'remarks', width: 45 },
  ];

  const headerRow = ws.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF2563EB' },
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.height = 20;

  let grandTotal = 0;
  for (const r of rows) {
    grandTotal += r.totalHours;
    const dayName = DAY_NAMES[r.date.getDay()];
    ws.addRow({
      date: formatDayShort(r.date),
      day: dayName,
      desc: r.descriptions.join('\n'),
      hours: Number(r.totalHours.toFixed(2)),
      remarks: r.remarks.join('\n'),
    });
  }

  const rowStart = 2;
  const rowEnd = rows.length + 1;
  for (let i = rowStart; i <= rowEnd; i++) {
    ws.getRow(i).alignment = { vertical: 'top', wrapText: true };
  }
  ws.getRow(rowEnd).alignment = { vertical: 'top', wrapText: true };

  if (rows.length === 0) {
    ws.addRow({});
    ws.getCell('A2').value = 'No entries for this period';
  }

  const totalRow = ws.addRow({
    date: 'Total',
    desc: '',
    hours: Number(grandTotal.toFixed(2)),
  });
  totalRow.font = { bold: true };
  totalRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE2E8F0' },
  };

  const dataStart = 2;
  const dataEnd = totalRow.number;
  if (dataEnd >= dataStart) {
    ws.eachRow((row, rowNumber) => {
      if (rowNumber >= dataStart && rowNumber <= dataEnd) {
        for (let c = 1; c <= 5; c++) {
          const cell = row.getCell(c);
          cell.border = {
            top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          };
        }
      }
    });
  }

  ws.getColumn(4).numFmt = '0.00';
  ws.getColumn(1).numFmt = 'DD-MMM-YYYY';

  ws.autoFilter = { from: 'A1', to: 'E1' };

  const buffer = await wb.xlsx.writeBuffer();
  return Buffer.from(buffer as ArrayBuffer);
}
