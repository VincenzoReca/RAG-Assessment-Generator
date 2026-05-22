import { generateChatTitleText } from './ai/llmTaskRouter.js';
import { getChatById, updateChat } from './chatManager.js';

const DEFAULT_CHAT_TITLES = new Set(['nuova chat', 'nuova chat...']);

function normalizeTitle(title) {
    return String(title || '').trim().toLowerCase();
}

function shouldGenerateTitle(chat) {
    if (!chat) return false;
    return DEFAULT_CHAT_TITLES.has(normalizeTitle(chat.Titolo));
}

function sanitizeGeneratedTitle(rawTitle) {
    return String(rawTitle || '')
        .replace(/[`"#*_]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 80);
}

async function generateChatTitle(firstUserMessage, assistantReply) {
    const prompt = `
Genera un titolo breve per una chat RAG.
Il titolo deve:
- essere in italiano
- avere massimo 6 parole
- essere specifico e utile
- non contenere virgolette, markdown o punteggiatura finale

Restituisci solo il titolo finale.

MESSAGGIO UTENTE:
${firstUserMessage}

RISPOSTA ASSISTENTE:
${assistantReply}
`;

    const generated = await generateChatTitleText(prompt);
    const title = sanitizeGeneratedTitle(generated);

    if (!title) {
        throw new Error('Titolo chat non valido generato dal modello.');
    }

    return title;
}

export async function refreshChatTitleFromFirstExchange(idChat, firstUserMessage, assistantReply) {
    const chat = getChatById(idChat);
    if (!shouldGenerateTitle(chat)) {
        return { updated: false, title: chat?.Titolo || null };
    }

    try {
        const nextTitle = await generateChatTitle(firstUserMessage, assistantReply);
        updateChat(idChat, nextTitle);
        return { updated: true, title: nextTitle };
    } catch (error) {
        console.error('[ChatTitleService] Errore generazione titolo:', error);
        return { updated: false, title: chat?.Titolo || null };
    }
}
