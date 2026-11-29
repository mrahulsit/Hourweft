import ExcelJS from 'exceljs';
import { PDFParse } from 'pdf-parse';

export interface ParsedImportRow {
  workDate: string;
  description: string;
  hours: number | null;
  raw: string;
}

export interface ParseResult {
  rows: ParsedImportRow[];
  detectedProject: string | null;
  warnings: string[];
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const WEEKDAY_PREFIX_RE = /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s*:?\s*/i;
const PAGE_FOOTER_RE = /--\s*\d+\s*of\s*\d+\s*--/gi;
const DATE_LINE_RE = /^(\d{1,2})-([A-Za-z]{3})-(\d{2,4})\b/;

function toIsoDate(day: number, month: number, year: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Unwrap an ExcelJS cell value to the plain value it displays. Formula cells
 * come back as { formula, result }, rich text as { richText: [...] } and
 * hyperlinks as { text, hyperlink }; reading those directly loses the value.
 */
export function plainCellValue(value: ExcelJS.CellValue): string | number | boolean | Date | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date || typeof value !== 'object') return value;
  if ('result' in value) {
    const result = value.result;
    if (result === undefined || result === null || (typeof result === 'object' && !(result instanceof Date))) {
      return null;
    }
    return result;
  }
  if ('richText' in value) return value.richText.map((part) => part.text).join('');
  if ('text' in value) return plainCellValue(value.text as ExcelJS.CellValue);
  return null;
}

export async function parseExcelTimesheet(buffer: Buffer): Promise<ParseResult> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as unknown as ArrayBuffer);
  const ws = wb.worksheets[0];
  const warnings: string[] = [];
  const rows: ParsedImportRow[] = [];
  let detectedProject: string | null = null;

  if (!ws) {
    return { rows, detectedProject, warnings: ['Workbook has no sheets'] };
  }

  let headerRowNumber: number | null = null;
  ws.eachRow((row, rowNumber) => {
    const firstCell = String(plainCellValue(row.getCell(1).value) ?? '').trim().toLowerCase();
    const secondCell = String(plainCellValue(row.getCell(2).value) ?? '').trim();
    if (firstCell === 'project') {
      detectedProject = secondCell || detectedProject;
    }
    if (firstCell === 'date') {
      headerRowNumber = rowNumber;
    }
  });

  if (headerRowNumber === null) {
    return { rows, detectedProject, warnings: ['Could not find a header row starting with "Date"'] };
  }

  for (let i = headerRowNumber + 1; i <= ws.rowCount; i++) {
    const row = ws.getRow(i);
    const dateCell = plainCellValue(row.getCell(1).value);
    const descCell = plainCellValue(row.getCell(3).value);
    const hoursCell = plainCellValue(row.getCell(4).value);

    if (!dateCell) continue;

    let workDate: string | null = null;
    if (dateCell instanceof Date) {
      workDate = toIsoDate(dateCell.getUTCDate(), dateCell.getUTCMonth() + 1, dateCell.getUTCFullYear());
    } else {
      const s = String(dateCell).trim();
      const m = s.match(DATE_LINE_RE);
      if (m) {
        const [, dd, mon, yy] = m;
        const monthIdx = MONTHS.indexOf(mon.toLowerCase());
        if (monthIdx >= 0) {
          const year = yy.length === 2 ? 2000 + Number(yy) : Number(yy);
          workDate = toIsoDate(Number(dd), monthIdx + 1, year);
        }
      }
    }

    if (!workDate) {
      warnings.push(`Row ${i}: could not parse date "${String(dateCell)}", skipped`);
      continue;
    }

    const description = String(descCell ?? '').replace(/\s+/g, ' ').trim();
    const hoursNum = typeof hoursCell === 'number' ? hoursCell : Number(hoursCell);
    const hours = Number.isFinite(hoursNum) && hoursNum > 0 ? hoursNum : null;

    if (!description && hours === null) continue;

    rows.push({ workDate, description, hours, raw: `${workDate} | ${description} | ${hours ?? ''}` });
  }

  return { rows, detectedProject, warnings };
}

export async function parsePdfTimesheet(buffer: Buffer): Promise<ParseResult> {
  const warnings: string[] = [];
  const parser = new PDFParse({ data: buffer });
  const { text } = await parser.getText();

  let detectedProject: string | null = null;
  const projectMatch = text.match(/Project\s*:\s*\t?\s*([^\n]+)/i);
  if (projectMatch) {
    detectedProject = projectMatch[1].replace(/\t/g, ' ').trim() || null;
  }

  const lines = text.split('\n');
  type Accumulator = { day: number; month: number; year: number; parts: string[] };
  const accumulated: Accumulator[] = [];
  let current: Accumulator | null = null;

  for (const rawLine of lines) {
    const line = rawLine.replace(/\r/g, '');
    const dateMatch = line.match(DATE_LINE_RE);
    if (dateMatch) {
      if (current) accumulated.push(current);
      const [, dd, mon, yy] = dateMatch;
      const monthIdx = MONTHS.indexOf(mon.toLowerCase());
      if (monthIdx < 0) {
        current = null;
        continue;
      }
      const year = yy.length === 2 ? 2000 + Number(yy) : Number(yy);
      const rest = line.slice(dateMatch[0].length);
      current = { day: Number(dd), month: monthIdx + 1, year, parts: rest.trim() ? [rest] : [] };
    } else if (current && line.trim().length > 0) {
      if (/^--\s*\d+\s*of\s*\d+\s*--$/i.test(line.trim())) continue;
      current.parts.push(line);
    }
  }
  if (current) accumulated.push(current);

  const rows: ParsedImportRow[] = accumulated.map((r) => {
    let joined = r.parts.join(' ').replace(/\t/g, ' ');
    joined = joined.replace(PAGE_FOOTER_RE, ' ').replace(/\s+/g, ' ').trim();

    const hoursMatch = joined.match(/(\d+(?:\.\d+)?)$/);
    let hours: number | null = null;
    let description = joined;
    if (hoursMatch) {
      hours = Number(hoursMatch[1]);
      description = joined.slice(0, hoursMatch.index).trim();
    }
    description = description.replace(WEEKDAY_PREFIX_RE, '').trim();

    const workDate = toIsoDate(r.day, r.month, r.year);
    return { workDate, description, hours, raw: `${workDate} | ${description} | ${hours ?? ''}` };
  });

  const usableRows = rows.filter((r) => r.description || r.hours !== null);
  if (usableRows.length === 0) {
    warnings.push('No timesheet rows could be detected in this PDF. Try exporting/uploading as Excel instead.');
  }

  return { rows: usableRows, detectedProject, warnings };
}

export async function parseTimesheetFile(
  buffer: Buffer,
  mimetype: string,
  filename: string
): Promise<ParseResult> {
  const isExcel =
    mimetype.includes('spreadsheet') ||
    mimetype.includes('excel') ||
    /\.xlsx?$/i.test(filename);
  const isPdf = mimetype.includes('pdf') || /\.pdf$/i.test(filename);

  if (isExcel) return parseExcelTimesheet(buffer);
  if (isPdf) return parsePdfTimesheet(buffer);

  return { rows: [], detectedProject: null, warnings: ['Unsupported file type. Please upload a .xlsx or .pdf file.'] };
}
