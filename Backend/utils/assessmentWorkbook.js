import fs from 'fs';
import path from 'path';
import * as XLSX from 'xlsx';

XLSX.set_fs(fs);

function getBookType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.xlsm') return 'xlsm';
    if (ext === '.xlsx') return 'xlsx';
    if (ext === '.csv') return 'csv';
    throw new Error(`Formato assessment non supportato: ${ext}`);
}

function normalizeCellValue(cell) {
    if (!cell) return null;
    if (typeof cell.w === 'string' && cell.w.trim()) return cell.w;
    if (typeof cell.v === 'string') return cell.v;
    if (typeof cell.v === 'number' || typeof cell.v === 'boolean') return String(cell.v);
    return null;
}

function getPopulatedCells(worksheet, range) {
    const cells = [];

    for (let rowIndex = range.s.r; rowIndex <= range.e.r; rowIndex++) {
        for (let colIndex = range.s.c; colIndex <= range.e.c; colIndex++) {
            const address = XLSX.utils.encode_cell({ r: rowIndex, c: colIndex });
            const cell = worksheet[address];
            if (!cell) continue;

            const value = normalizeCellValue(cell);
            const formula = cell.f || null;
            if (value === null && !formula) continue;

            cells.push({
                address,
                row: rowIndex + 1,
                col: colIndex + 1,
                value,
                formula
            });
        }
    }

    return cells;
}

function getRangePreviewRows(worksheet, range, maxRows = 200, maxCols = 30) {
    const previewRows = [];
    const endRow = Math.min(range.e.r, range.s.r + maxRows - 1);
    const endCol = Math.min(range.e.c, range.s.c + maxCols - 1);

    for (let rowIndex = range.s.r; rowIndex <= endRow; rowIndex++) {
        const columns = [];

        for (let colIndex = range.s.c; colIndex <= endCol; colIndex++) {
            const address = XLSX.utils.encode_cell({ r: rowIndex, c: colIndex });
            const cell = worksheet[address];
            const value = normalizeCellValue(cell);
            const formula = cell?.f || null;

            columns.push({
                address,
                col: colIndex + 1,
                value,
                formula,
                isEmpty: value === null && !formula
            });
        }

        previewRows.push({
            row: rowIndex + 1,
            cells: columns
        });
    }

    return previewRows;
}

export function readAssessmentStructure(filePath) {
    const workbook = XLSX.readFile(filePath, {
        bookVBA: true,
        cellFormula: true,
        cellStyles: true,
        raw: false
    });

    const sheets = workbook.SheetNames.map((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        const ref = worksheet['!ref'];
        if (!ref) {
            return {
                name: sheetName,
                range: null,
                populatedCells: []
            };
        }

        const range = XLSX.utils.decode_range(ref);

        return {
            name: sheetName,
            range: {
                startRow: range.s.r + 1,
                endRow: range.e.r + 1,
                startCol: range.s.c + 1,
                endCol: range.e.c + 1
            },
            populatedCells: getPopulatedCells(worksheet, range),
            previewRows: getRangePreviewRows(worksheet, range)
        };
    });

    return {
        fileType: getBookType(filePath),
        sheetNames: workbook.SheetNames,
        sheets
    };
}

export function stringifyAssessmentStructure(structuredContent) {
    return JSON.stringify(structuredContent);
}

export function applyAssessmentAnswers(templatePath, outputPath, answers) {
    const workbook = XLSX.readFile(templatePath, {
        bookVBA: true,
        cellFormula: true,
        cellStyles: true,
        raw: false
    });

    for (const answer of answers) {
        if (!answer?.sheet || !answer?.address) continue;

        const worksheet = workbook.Sheets[answer.sheet];
        if (!worksheet) continue;

        const currentCell = worksheet[answer.address];
        const nextValue = answer.value ?? '';

        worksheet[answer.address] = {
            t: 's',
            v: String(nextValue),
            w: String(nextValue),
            ...(currentCell?.s ? { s: currentCell.s } : {})
        };

        const currentRange = worksheet['!ref'];
        const target = XLSX.utils.decode_cell(answer.address);
        if (!currentRange) {
            worksheet['!ref'] = XLSX.utils.encode_range({ s: target, e: target });
        } else {
            const range = XLSX.utils.decode_range(currentRange);
            range.s.r = Math.min(range.s.r, target.r);
            range.s.c = Math.min(range.s.c, target.c);
            range.e.r = Math.max(range.e.r, target.r);
            range.e.c = Math.max(range.e.c, target.c);
            worksheet['!ref'] = XLSX.utils.encode_range(range);
        }
    }

    XLSX.writeFile(workbook, outputPath, {
        bookType: getBookType(outputPath),
        bookVBA: true
    });
}
