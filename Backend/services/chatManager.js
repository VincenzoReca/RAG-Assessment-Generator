import db from '../DB/sqlite_init.js';

export function createChat(idUtente, titolo, azienda) {
    const stmt = db.prepare("INSERT INTO Chat (IDUtente, Titolo, Azienda) VALUES (?, ?, ?)");
    const info = stmt.run(idUtente, titolo, azienda);
    return info.lastInsertRowid;
}

export function getAllChats() {
    const stmt = db.prepare("SELECT * FROM Chat");
    return stmt.all();
}

export function getUserChats(idUtente) {
    const stmt = db.prepare("SELECT * FROM Chat WHERE IDUtente = ? ORDER BY IDChat DESC");
    return stmt.all(idUtente);
}

export function getChatById(id) {
    const stmt = db.prepare("SELECT * FROM Chat WHERE IDChat = ?");
    return stmt.get(id);
}

export function updateChat(id, titolo) {
    const stmt = db.prepare("UPDATE Chat SET Titolo = ? WHERE IDChat = ?");
    const info = stmt.run(titolo, id);
    return info.changes > 0;
}

export function deleteChat(id) {
    const stmt = db.prepare("DELETE FROM Chat WHERE IDChat = ?");
    const info = stmt.run(id);
    return info.changes > 0;
}

export function updateCompanyName(idUtente, oldName, newName) {
    let stmt;
    let info;
    if (oldName === 'Senza Azienda') {
        stmt = db.prepare("UPDATE Chat SET Azienda = ? WHERE IDUtente = ? AND (Azienda IS NULL OR Azienda = 'Senza Azienda' OR Azienda = '')");
        info = stmt.run(newName, idUtente);
    } else {
        stmt = db.prepare("UPDATE Chat SET Azienda = ? WHERE IDUtente = ? AND Azienda = ?");
        info = stmt.run(newName, idUtente, oldName);
    }
    return info.changes > 0;
}

export function saveMessagePair(idChat, testoUtente, rispostaAI) {
    const insertMsg = db.prepare(`
        INSERT INTO Messaggio (IDChat, Mittente, Contenuto)
        VALUES (?, ?, ?)
    `);

    const tx = db.transaction(() => {
        insertMsg.run(idChat, 'Utente', testoUtente);
        insertMsg.run(idChat, 'Sistema', rispostaAI);
    });

    tx();
    return true;
}