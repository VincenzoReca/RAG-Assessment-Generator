import db from '../DB/sqlite_init.js';
import { deleteSourceVectors } from './chunkManager.js';

// get delle fonti passando IDNotebook
export function getFontiByChatId(idChat) {
    const stmt = db.prepare("SELECT * FROM Fonte WHERE IDChat = ?");
    return stmt.all(idChat);
}
// get della fonte tramite il suo ID
export function getFonteById(id) {
    const stmt = db.prepare("SELECT * FROM Fonte WHERE IDFonte = ?");
    return stmt.get(id);
}

// funzione per cancellare una fonte
export async function deleteFonte(id) {
    // Prima recuperiamo la fonte per essere sicuri che esista
    const fonte = getFonteById(id);
    if (!fonte) return false;

    try {
        // Eliminiamo i vettori da ChromaDB e sqlite
        await deleteSourceVectors(id);
        console.log(`[FonteManager] Vettori eliminati per Fonte ID: ${id}`);
        const stmt = db.prepare("DELETE FROM Fonte WHERE IDFonte = ?");
        const info = stmt.run(id);

        return info.changes > 0;
    } catch (error) {
        console.error(`[FonteManager] Errore cancellazione fonte ${id}:`, error);
        throw error;
    }
}

// l'utente può cambiare il titolo da UI
export function updateFonte(id, nuovoNome) {
    try {
        const stmt = db.prepare("UPDATE Fonte SET Nome = ? WHERE IDFonte = ?");
        const info = stmt.run(nuovoNome, id);
        
        console.log(`[FonteManager] Fonte ${id} rinominata in: ${nuovoNome}`);
        
        // Ritorna true se almeno una riga è stata modificata
        return info.changes > 0;
    } catch (error) {
        console.error(`[FonteManager] Errore rinomina fonte ${id}:`, error);
        return false;
    }
}