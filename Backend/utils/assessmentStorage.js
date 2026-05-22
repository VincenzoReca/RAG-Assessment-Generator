import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const baseDir = path.join(process.cwd(), 'Backend', 'storage', 'assessments');
const templatesDir = path.join(baseDir, 'templates');
const generatedDir = path.join(baseDir, 'generated');

function ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}

function sanitizeFileName(fileName) {
    return fileName.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_');
}

export function ensureAssessmentStorage() {
    ensureDir(templatesDir);
    ensureDir(generatedDir);
}

export function buildTemplatePath(idChat, originalName) {
    ensureAssessmentStorage();
    const safeName = sanitizeFileName(originalName);
    return path.join(templatesDir, `chat_${idChat}_${safeName}`);
}

export function buildGeneratedPath(idChat, originalName) {
    ensureAssessmentStorage();
    const ext = path.extname(originalName);
    const baseName = path.basename(originalName, ext);
    const safeName = sanitizeFileName(baseName);
    const suffix = crypto.randomUUID();
    return path.join(generatedDir, `chat_${idChat}_${safeName}_${suffix}${ext}`);
}

export function deleteStoredFile(filePath) {
    if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
}

export function getDownloadName(filePath, fallbackName) {
    if (!filePath) {
        return fallbackName;
    }
    return path.basename(filePath);
}
