import db from '../DB/sqlite_init.js';
import { deleteStoredFile } from '../utils/assessmentStorage.js';

export function getAssessmentTemplateByChatId(idChat) {
    const stmt = db.prepare('SELECT * FROM AssessmentTemplate WHERE IDChat = ?');
    return stmt.get(idChat);
}

export function upsertAssessmentTemplate(idChat, nome, tipo, filePath, structuredContent) {
    const existing = getAssessmentTemplateByChatId(idChat);

    if (existing) {
        deleteStoredFile(existing.FilePath);
        const stmt = db.prepare(`
            UPDATE AssessmentTemplate
            SET Nome = ?, Tipo = ?, FilePath = ?, StructuredContent = ?, DataCaricamento = CURRENT_TIMESTAMP
            WHERE IDChat = ?
        `);
        stmt.run(nome, tipo, filePath, structuredContent, idChat);
        return getAssessmentTemplateByChatId(idChat);
    }

    const stmt = db.prepare(`
        INSERT INTO AssessmentTemplate (IDChat, Nome, Tipo, FilePath, StructuredContent)
        VALUES (?, ?, ?, ?, ?)
    `);
    const info = stmt.run(idChat, nome, tipo, filePath, structuredContent);

    return db.prepare('SELECT * FROM AssessmentTemplate WHERE IDAssessmentTemplate = ?').get(info.lastInsertRowid);
}

export function deleteAssessmentTemplateByChatId(idChat) {
    const existing = getAssessmentTemplateByChatId(idChat);
    if (!existing) return false;

    deleteStoredFile(existing.FilePath);
    const stmt = db.prepare('DELETE FROM AssessmentTemplate WHERE IDChat = ?');
    const info = stmt.run(idChat);
    return info.changes > 0;
}
