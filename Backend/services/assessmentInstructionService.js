import { getFontiByChatId } from './fonteManager.js';

const MAX_SOURCE_CHARS = 7000;
const NOTE_EXCERPT_LENGTH = 1800;
const FILE_EXCERPT_LENGTH = 900;

function normalizeText(text) {
    return String(text || '').replace(/\s+/g, ' ').trim();
}

function buildSourceExcerpt(source) {
    const isNote = source.Tipo === 'nota_convertita';
    const rawText = isNote
        ? source.Contenuto
        : source.Riassunto || source.Contenuto;

    const normalized = normalizeText(rawText);
    const maxLength = isNote ? NOTE_EXCERPT_LENGTH : FILE_EXCERPT_LENGTH;

    return normalized.slice(0, maxLength);
}

export function buildAssessmentInstructionContext(idChat, selectedSourceIds = []) {
    const selectedIds = new Set(
        (Array.isArray(selectedSourceIds) ? selectedSourceIds : []).map((id) => Number(id))
    );

    const allSources = getFontiByChatId(idChat);
    const relevantSources = selectedIds.size > 0
        ? allSources.filter((source) => selectedIds.has(Number(source.IDFonte)))
        : allSources;

    if (relevantSources.length === 0) {
        return 'Nessuna nota o fonte selezionata disponibile come istruzione esplicita.';
    }

    const orderedSources = [...relevantSources].sort((left, right) => {
        if (left.Tipo === 'nota_convertita' && right.Tipo !== 'nota_convertita') return -1;
        if (left.Tipo !== 'nota_convertita' && right.Tipo === 'nota_convertita') return 1;
        return Number(left.IDFonte) - Number(right.IDFonte);
    });

    let totalChars = 0;
    const sections = [];

    for (const source of orderedSources) {
        const excerpt = buildSourceExcerpt(source);
        if (!excerpt) continue;

        const section = [
            `Fonte: ${source.Nome}`,
            `Tipo: ${source.Tipo || 'sconosciuto'}`,
            `Contenuto: ${excerpt}`
        ].join('\n');

        if (totalChars + section.length > MAX_SOURCE_CHARS && sections.length > 0) {
            break;
        }

        sections.push(section);
        totalChars += section.length;
    }

    return sections.length > 0
        ? sections.join('\n\n---\n\n')
        : 'Nessuna nota o fonte selezionata disponibile come istruzione esplicita.';
}
