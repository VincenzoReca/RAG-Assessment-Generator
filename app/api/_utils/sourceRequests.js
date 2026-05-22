import fs from 'fs';
import path from 'path';
import { processUploadedFile, processTextAsSource } from '../../../Backend/services/chunkManager.js';
import { getFontiByChatId, deleteFonte } from '../../../Backend/services/fonteManager.js';

function ensureTempFolder() {
    const tempFolder = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempFolder)) {
        fs.mkdirSync(tempFolder);
    }
    return tempFolder;
}

export function listSourcesByChatId(idChat) {
    return getFontiByChatId(idChat);
}

export async function createSourceForChat(idChat, formData, options = {}) {
    const {
        requireTextContent = false,
        requireFile = false,
        rejectUnsupportedType = false
    } = options;

    const tipo = formData.get('tipo');

    if (tipo === 'testo') {
        const contenuto = formData.get('contenuto');
        const titolo = formData.get('titolo') || 'Nota testuale';

        if (requireTextContent && !contenuto) {
            throw new Error('contenuto mancante');
        }

        return processTextAsSource(idChat, titolo, contenuto);
    }

    if (tipo === 'file') {
        const file = formData.get('file');

        if (requireFile && !file) {
            throw new Error('file mancante');
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const tempFolder = ensureTempFolder();
        const tempPath = path.join(tempFolder, file.name);

        fs.writeFileSync(tempPath, buffer);

        try {
            return await processUploadedFile(idChat, tempPath, file.type, file.name);
        } finally {
            if (fs.existsSync(tempPath)) {
                fs.unlinkSync(tempPath);
            }
        }
    }

    if (rejectUnsupportedType) {
        throw new Error('tipo non supportato');
    }

    return null;
}

export async function deleteSourceById(idFonte) {
    return deleteFonte(idFonte);
}
