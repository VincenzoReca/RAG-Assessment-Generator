import db from '../DB/sqlite_init.js';

//Recupera tutti i messaggi di una chat
export function getMessagesByChatId(idChat) {
    return db.prepare("SELECT * FROM Messaggio WHERE IDChat = ? ORDER BY DataInvio ASC").all(idChat);
}

//Recupera un singolo messaggio
export function getMessageById(idMessaggio) {
    return db.prepare("SELECT * FROM Messaggio WHERE IDMessaggio = ?").get(idMessaggio);
}

//Crea un messaggio
export function createMessage(idChat, ruolo, testo) {
    const stmt = db.prepare(`
        INSERT INTO Messaggio (IDChat, Ruolo, Testo)
        VALUES (?, ?, ?)
    `);
    const info = stmt.run(idChat, ruolo, testo);
    return info.lastInsertRowid;
}

//Elimina messaggio
export function deleteMessage(idMessaggio) {
    const info = db.prepare("DELETE FROM Messaggio WHERE IDMessaggio = ?").run(idMessaggio);
    return info.changes > 0;
}

// Elimina tutti i messaggi di una chat
export function deleteAllMessages(idChat) {
    const info = db.prepare("DELETE FROM Messaggio WHERE IDChat = ?").run(idChat);
    return info.changes > 0;
}