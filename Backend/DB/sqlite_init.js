import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// inseriti per errori nellas creazione del path del db
const dbPath = path.join(
  process.cwd(),
  "Backend",
  "DB",
  "RAG.sqlite.db"
);

const dbFolder = path.dirname(dbPath);
if (!fs.existsSync(dbFolder)) {
  fs.mkdirSync(dbFolder, { recursive: true });
}

console.log(`[DB Init] Connessione al database in: ${dbPath}`);

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");
// definiamo lo schema per le entità persistenti
const schema = `
    CREATE TABLE IF NOT EXISTS Utente (
        IDUtente INTEGER PRIMARY KEY AUTOINCREMENT,
        HashedPassword TEXT NOT NULL,
        Nome TEXT NOT NULL,         
        Cognome TEXT NOT NULL,
        Mail TEXT UNIQUE NOT NULL,
        IsVerified INTEGER DEFAULT 0,
        OTP TEXT
    );

    CREATE TABLE IF NOT EXISTS Chat (
        IDChat INTEGER PRIMARY KEY AUTOINCREMENT,
        IDUtente INTEGER NOT NULL,
        Azienda TEXT,
        Titolo TEXT,  
        DataCreazione DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (IDUtente) REFERENCES Utente(IDUtente) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS Fonte (
        IDFonte INTEGER PRIMARY KEY AUTOINCREMENT,
        IDChat INTEGER NOT NULL,
        Nome TEXT NOT NULL,
        Tipo TEXT,
        DataCaricamento DATETIME DEFAULT CURRENT_TIMESTAMP,
        Contenuto TEXT,
        Riassunto TEXT,
        FOREIGN KEY (IDChat) REFERENCES Chat(IDChat) ON DELETE CASCADE
    );
    
    CREATE TABLE IF NOT EXISTS Messaggio (
        IDMessaggio INTEGER PRIMARY KEY AUTOINCREMENT,
        IDChat INTEGER NOT NULL,             
        Ruolo TEXT NOT NULL CHECK(Ruolo IN ('user', 'RAG')),
        Testo TEXT NOT NULL,             
        DataInvio DATETIME DEFAULT CURRENT_TIMESTAMP, 
        FOREIGN KEY (IDChat) REFERENCES Chat(IDChat) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS Assessment (
        IDAssessment INTEGER PRIMARY KEY AUTOINCREMENT,
        IDChat INTEGER NOT NULL,
        Nome TEXT,
        DataCaricamento DATETIME DEFAULT CURRENT_TIMESTAMP,
        Tipo TEXT,
        FilePath TEXT,
        TemplateID INTEGER,
        GenerationMetadata TEXT,
        FOREIGN KEY (IDChat) REFERENCES Chat(IDChat) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS AssessmentTemplate (
        IDAssessmentTemplate INTEGER PRIMARY KEY AUTOINCREMENT,
        IDChat INTEGER NOT NULL UNIQUE,
        Nome TEXT NOT NULL,
        Tipo TEXT NOT NULL,
        FilePath TEXT NOT NULL,
        StructuredContent TEXT,
        DataCaricamento DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (IDChat) REFERENCES Chat(IDChat) ON DELETE CASCADE
    );
`;

try {
  db.exec(schema);
  console.log("[DB] Schema inizializzato.");
} catch (e) {
  console.error("[DB] Errore inizializzazione schema:", e);
}

function getTableColumns(tableName) {
  return db.prepare(`PRAGMA table_info(${tableName})`).all().map((column) => column.name);
}

export default db;
