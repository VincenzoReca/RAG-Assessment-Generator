import fs from 'fs';
import path from 'path';
import { buildTemplatePath } from '../utils/assessmentStorage.js';
import { readAssessmentStructure, stringifyAssessmentStructure } from '../utils/assessmentWorkbook.js';
import { upsertAssessmentTemplate } from './assessmentTemplateManager.js';

function validateAssessmentExtension(fileName) {
    const ext = path.extname(fileName).toLowerCase();
    if (!['.csv', '.xlsx', '.xlsm'].includes(ext)) {
        throw new Error('Formato assessment non supportato. Usa .csv, .xlsx o .xlsm.');
    }
}

export async function saveAssessmentTemplate(idChat, file) {
    validateAssessmentExtension(file.name);

    const buffer = Buffer.from(await file.arrayBuffer());
    const templatePath = buildTemplatePath(idChat, file.name);
    fs.writeFileSync(templatePath, buffer);

    const structuredContent = readAssessmentStructure(templatePath);

    return upsertAssessmentTemplate(
        idChat,
        file.name,
        file.type || path.extname(file.name).toLowerCase(),
        templatePath,
        stringifyAssessmentStructure(structuredContent)
    );
}
