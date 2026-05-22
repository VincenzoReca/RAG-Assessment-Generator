import path from 'path';
import { generateSourceTitleText } from './ai/llmTaskRouter.js';

const MAX_SOURCE_TITLE_LENGTH = 80;
const TITLE_SOURCE_CHAR_LIMIT = 3000;

function normalizeWhitespace(text) {
    return String(text || '').replace(/\s+/g, ' ').trim();
}

function stripWrappingPunctuation(text) {
    return text.replace(/^["'`]+|["'`]+$/g, '').trim();
}

function cleanGeneratedTitle(text) {
    const singleLine = normalizeWhitespace(text).split(/[.!?\n]/)[0] || '';
    const stripped = stripWrappingPunctuation(singleLine);
    return stripped.slice(0, MAX_SOURCE_TITLE_LENGTH).trim();
}

function buildExcerptTitle(text) {
    const normalized = normalizeWhitespace(text);
    if (!normalized) return null;

    const words = normalized.split(' ').filter(Boolean).slice(0, 8);
    if (words.length === 0) return null;

    return words.join(' ').slice(0, MAX_SOURCE_TITLE_LENGTH).trim();
}

function buildFallbackTitle(content, fallbackName, defaultTitle) {
    const excerptTitle = buildExcerptTitle(content);
    if (excerptTitle) {
        return excerptTitle;
    }

    const normalizedFallback = normalizeWhitespace(fallbackName);
    if (normalizedFallback) {
        const parsedName = path.parse(normalizedFallback);
        return (parsedName.name || normalizedFallback).slice(0, MAX_SOURCE_TITLE_LENGTH).trim();
    }

    return defaultTitle;
}

export async function generateSourceTitle(content, options = {}) {
    const {
        fallbackName = '',
        defaultTitle = 'Fonte caricata'
    } = options;

    const normalizedContent = normalizeWhitespace(content);
    const fallbackTitle = buildFallbackTitle(normalizedContent, fallbackName, defaultTitle);

    if (!normalizedContent) {
        return fallbackTitle;
    }

    const prompt = `
Genera un titolo molto breve e chiaro per una fonte caricata dall'utente.
Il titolo deve:
- descrivere il contenuto principale
- essere in italiano
- essere lungo al massimo 8 parole
- non contenere virgolette, punti finali, markdown o prefissi come "Titolo:"

Restituisci solo il titolo finale.

CONTENUTO:
${normalizedContent.slice(0, TITLE_SOURCE_CHAR_LIMIT)}
`;

    try {
        const rawTitle = await generateSourceTitleText(prompt);
        const cleanedTitle = cleanGeneratedTitle(rawTitle);
        return cleanedTitle || fallbackTitle;
    } catch (error) {
        console.error('[SourceTitleService] Errore generazione titolo fonte:', error);
        return fallbackTitle;
    }
}
