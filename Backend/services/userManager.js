import db  from '../DB/sqlite_init.js';
import { hashpwd, verifypwd } from '../utils/hashPassword.js'

export async function authUser(mail, password) {
    const stm = db.prepare("SELECT * FROM Utente WHERE Mail = ?");
    const user = stm.get(mail);
    
    if (!user) return null;
    if (user.IsVerified === 0) throw new Error("Account non verificato");

    const isAuth = await verifypwd(password, user.HashedPassword);
    return isAuth ? user : null;
}

export async function createUser(password, nome, cognome, mail, otp) {
    const hashedPassword = await hashpwd(password);
    const stmt = db.prepare(`
        INSERT INTO Utente (HashedPassword, Nome, Cognome, Mail, OTP) 
        VALUES (?, ?, ?, ?, ?)
    `);
    
    const info = stmt.run(hashedPassword, nome, cognome, mail, otp);
    return info.lastInsertRowid;
}

export function verifyOTP(mail, otpInput) {
    const stmt = db.prepare("SELECT OTP, IsVerified FROM Utente WHERE Mail = ?");
    const user = stmt.get(mail);

    if (user?.IsVerified === 1) {
        return { success: false, message: "Account già verificato" };
    }

    if (user && user.OTP === otpInput) {
        db.prepare("UPDATE Utente SET IsVerified = 1, OTP = NULL WHERE Mail = ?").run(mail);
        return true;
    }
    return false;
}

// get dell'user by mail
export function getUserByEmail(mail) {
    const stmt = db.prepare("SELECT * FROM Utente WHERE Mail = ?");
    return stmt.get(mail);
}

// get del singolo user by ID
export function getUserById(id) {
    const stmt = db.prepare("SELECT * FROM Utente WHERE IDUtente = ?");
    return stmt.get(id);
}

// aggiornamento
export function updateUser(id, dati) {
    const current = getUserById(id);
    if (!current) return false;

    // Aggiorna solo Nome e cognome presenti nei nuovi dati
    const nome = dati.nome || current.Nome;
    const cognome = dati.cognome || current.Cognome;

    const stmt = db.prepare(`
        UPDATE Utente SET Nome = ?, Cognome = ? WHERE IDUtente = ?
    `);
    
    const info = stmt.run(nome, cognome, id);
    return info.changes > 0;
}

// cancellazione 
export function deleteUser(id) {
    const stmt = db.prepare("DELETE FROM Utente WHERE IDUtente = ?");
    const info = stmt.run(id);
    return info.changes > 0;
}
