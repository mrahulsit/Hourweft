import { test } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { parseExcelTimesheet, parseTimesheetFile, plainCellValue } from './import-parse';

async function workbookBuffer(rows: ExcelJS.CellValue[][]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Timesheet');
  for (const row of rows) ws.addRow(row);
  return Buffer.from(await wb.xlsx.writeBuffer());
}

const HEADER = ['Date', 'Day', 'Description', 'Hours'];

/** A formula cell as ExcelJS reads it back: the formula plus its cached result. */
const formula = (expr: string, result: unknown) => ({ formula: expr, result }) as unknown as ExcelJS.CellValue;

test('plainCellValue unwraps formula, rich text and hyperlink cells', () => {
  assert.equal(plainCellValue(formula('4+4', 8)), 8);
  assert.equal(plainCellValue(formula('A1', { error: '#REF!' })), null);
  assert.equal(plainCellValue({ richText: [{ text: 'Code ' }, { text: 'review', font: { bold: true } }] }), 'Code review');
  assert.equal(plainCellValue({ text: 'Ticket 42', hyperlink: 'https://example.com/42' }), 'Ticket 42');
  assert.equal(plainCellValue('plain'), 'plain');
  assert.equal(plainCellValue(null), null);
});

test('parseExcelTimesheet reads project, dates, descriptions and hours', async () => {
  const buffer = await workbookBuffer([
    ['Project', 'Acme Portal'],
    HEADER,
    [new Date(Date.UTC(2026, 10, 2)), 'Mon', '  Sprint   planning ', 8],
    ['3-Nov-26', 'Tue', 'Bug fixes', 7.5],
    [new Date(Date.UTC(2026, 10, 4)), 'Wed', '', null],
  ]);

  const result = await parseExcelTimesheet(buffer);

  assert.equal(result.detectedProject, 'Acme Portal');
  assert.deepEqual(result.warnings, []);
  assert.deepEqual(
    result.rows.map(({ workDate, description, hours }) => ({ workDate, description, hours })),
    [
      { workDate: '2026-11-02', description: 'Sprint planning', hours: 8 },
      { workDate: '2026-11-03', description: 'Bug fixes', hours: 7.5 },
    ]
  );
});

test('parseExcelTimesheet keeps values from formula and rich-text cells', async () => {
  const buffer = await workbookBuffer([
    HEADER,
    [new Date(Date.UTC(2026, 10, 2)), 'Mon', 'Formula hours', formula('4+4', 8)],
    [new Date(Date.UTC(2026, 10, 3)), 'Tue', { richText: [{ text: 'Rich ' }, { text: 'text', font: { bold: true } }] }, 6],
    [formula('DATE(2026,11,4)', new Date(Date.UTC(2026, 10, 4))), 'Wed', 'Formula date', 7],
  ]);

  const result = await parseExcelTimesheet(buffer);

  assert.deepEqual(result.warnings, []);
  assert.deepEqual(
    result.rows.map(({ workDate, description, hours }) => ({ workDate, description, hours })),
    [
      { workDate: '2026-11-02', description: 'Formula hours', hours: 8 },
      { workDate: '2026-11-03', description: 'Rich text', hours: 6 },
      { workDate: '2026-11-04', description: 'Formula date', hours: 7 },
    ]
  );
});

test('parseExcelTimesheet warns about unparseable dates and a missing header', async () => {
  const withBadDate = await parseExcelTimesheet(await workbookBuffer([HEADER, ['someday', 'Mon', 'Work', 8]]));
  assert.equal(withBadDate.rows.length, 0);
  assert.match(withBadDate.warnings[0], /could not parse date "someday"/);

  const noHeader = await parseExcelTimesheet(await workbookBuffer([['Name', 'Hours']]));
  assert.deepEqual(noHeader.warnings, ['Could not find a header row starting with "Date"']);
});

test('parseTimesheetFile rejects unsupported file types', async () => {
  const result = await parseTimesheetFile(Buffer.from('a,b'), 'text/csv', 'sheet.csv');
  assert.deepEqual(result.rows, []);
  assert.match(result.warnings[0], /Unsupported file type/);
});
