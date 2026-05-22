import db from '../DB/sqlite_init.js';
import { deleteStoredFile } from '../utils/assessmentStorage.js';

export function createGeneratedAssessment(idChat, templateId, nome, tipo, filePath, generationMetadata) {
    const stmt = db.prepare(`
        INSERT INTO Assessment (IDChat, Nome, Tipo, FilePath, TemplateID, GenerationMetadata)
        VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
        idChat,
        nome,
        tipo,
        filePath,
        templateId,
        generationMetadata ? JSON.stringify(generationMetadata) : null
    );

    return db.prepare('SELECT * FROM Assessment WHERE IDAssessment = ?').get(info.lastInsertRowid);
}

export function getGeneratedAssessmentsByChatId(idChat) {
    const stmt = db.prepare('SELECT * FROM Assessment WHERE IDChat = ? ORDER BY IDAssessment DESC');
    return stmt.all(idChat);
}

export function getGeneratedAssessmentById(idAssessment) {
    const stmt = db.prepare('SELECT * FROM Assessment WHERE IDAssessment = ?');
    return stmt.get(idAssessment);
}

export function deleteGeneratedAssessment(idAssessment) {
    const assessment = getGeneratedAssessmentById(idAssessment);
    if (!assessment) return false;

    deleteStoredFile(assessment.FilePath);
    const stmt = db.prepare('DELETE FROM Assessment WHERE IDAssessment = ?');
    const info = stmt.run(idAssessment);
    return info.changes > 0;
}
