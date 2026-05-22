import fs from 'fs';
import { PDFExtract } from 'pdf.js-extract';
import db from '../DB/sqlite_init.js'; 
import { getCollection } from '../utils/chromaClient.js';
import { splitTextIntoChunks } from '../utils/textSplitter.js';
import { generateSourceSummaryText } from './ai/llmTaskRouter.js';
import { generateEmbedding } from './ai/embeddingFactory.js';
import { generateSourceTitle } from './sourceTitleService.js';

const pdfExtract = new PDFExtract();

function extractPdfText(filePath) {
    return new Promise((resolve, reject) => {
        const options = {};
        pdfExtract.extract(filePath, options, (err, data) => {
            if (err) return reject(err);
            
            const fullText = data.pages
                .map(page => page.content.map(item => item.str).join(' '))
                .join('\n');
            
            resolve(fullText);
        });
    });
}

async function generateSummary(text) {
    if (!text || text.trim().length === 0) return null;

    const truncatedText = text.substring(0, 4000); 
    const prompt = `
        Sei un esperto nel sintetizzare documenti complessi.
        Genera un riassunto conciso e informativo del seguente testo.
        Il riassunto deve catturare i punti chiave e i concetti principali in uno o due paragrafi al massimo.
        Usa un linguaggio chiaro e diretto.

        TESTO:
        ${truncatedText}

        RIASSUNTO:
    `;

    try {
        return await generateSourceSummaryText(prompt);
    } catch (error) {
        console.error("[ChunkManager] Errore generazione riassunto:", error);
        return "Impossibile generare il riassunto automaticamente.";
    }
}

export async function processTextAsSource(idChat, titolo, contenutoTestuale) {
    const riassunto = await generateSummary(contenutoTestuale);
    const generatedTitle = await generateSourceTitle(contenutoTestuale, {
        fallbackName: titolo,
        defaultTitle: 'Nota contestuale'
    });

    const idFonte = db.transaction(() => {
        const stmt = db.prepare(`
            INSERT INTO Fonte (IDChat, Nome, Tipo, Contenuto, Riassunto)
            VALUES (?, ?, ?, ?, ?)
        `);
        const info = stmt.run(idChat, generatedTitle, 'nota_convertita', contenutoTestuale, riassunto);
        return info.lastInsertRowid;
    })();

    try {
        await storeChunksInChroma(idFonte, idChat, contenutoTestuale);
        return idFonte;
    } catch (error) {
        db.prepare('DELETE FROM Fonte WHERE IDFonte = ?').run(idFonte);
        throw error;
    }
}

export async function processUploadedFile(idChat, filePath, fileType, originalName) {
    let fullText = "";

    if (fileType === 'application/pdf') {
        try {
            fullText = await extractPdfText(filePath);
            if (!fullText || fullText.trim().length === 0) {
                throw new Error("Il PDF risulta vuoto dopo l'estrazione.");
            }
        } catch (error) {
            console.error("[ChunkManager] Errore lettura PDF:", error);
            throw new Error("Impossibile leggere il contenuto del PDF.");
        }
    } else {
        const dataBuffer = fs.readFileSync(filePath);
        fullText = dataBuffer.toString('utf-8');
    }

    fullText = fullText.replace(/\0/g, '');
    const riassunto = await generateSummary(fullText);
    const generatedTitle = await generateSourceTitle(fullText, {
        fallbackName: originalName,
        defaultTitle: 'Documento caricato'
    });

    const idFonte = db.transaction(() => {
        const stmt = db.prepare(`
            INSERT INTO Fonte (IDChat, Nome, Tipo, Contenuto, Riassunto)
            VALUES (?, ?, ?, ?, ?)
        `);
        const info = stmt.run(idChat, generatedTitle, fileType, fullText, riassunto);
        return info.lastInsertRowid;
    })();

    try {
        await storeChunksInChroma(idFonte, idChat, fullText);
        return idFonte;
    } catch (error) {
        db.prepare('DELETE FROM Fonte WHERE IDFonte = ?').run(idFonte);
        throw error;
    }
}

async function storeChunksInChroma(idFonte, idChat, text) {
    const collection = await getCollection();
    const chunks = splitTextIntoChunks(text, 1000, 200);

    const ids = [];
    const embeddings = [];
    const metadatas = [];
    const documents = [];

    for (let i = 0; i < chunks.length; i++) {
        const chunkText = chunks[i];
        try {
            const vector = await generateEmbedding(chunkText);

            ids.push(`chat_${idChat}_src_${idFonte}_chk_${i}`);
            embeddings.push(vector);
            documents.push(chunkText);
            metadatas.push({
                idChat: Number(idChat),
                idFonte: Number(idFonte),
                chunkIndex: i
            });
        } catch (error) {
            console.error(`[ChunkManager] Errore embedding chunk ${i}:`, error.message);
        }
    }

    if (ids.length > 0) {
        await collection.add({
            ids: ids,
            embeddings: embeddings,
            metadatas: metadatas,
            documents: documents
        });
    }
}

export async function deleteSourceVectors(idFonte) {
    const collection = await getCollection();
    try {
        await collection.delete({
            where: { "idFonte": Number(idFonte) }
        });
    } catch (e) {
        console.error("[ChunkManager] Errore pulizia vettori:", e);
    }
}
