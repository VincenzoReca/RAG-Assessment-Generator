/**
 * Divide il testo in chunk di dimensione specificata con sovrapposizione.
 * @param {string} text - Testo intero.
 * @param {number} chunkSize - Dimensione massima in caratteri.
 * @param {number} overlap - Caratteri di sovrapposizione.
 */
export function splitTextIntoChunks(text, chunkSize = 1000, overlap = 100) {
    const chunks = [];
    let start = 0;
    
    // Pulisce il testo da spazi multipli
    const safeText = text || "";
    const cleanText = safeText.replace(/\s+/g, ' ').trim();

    if (!cleanText) return [];
    if (cleanText.length <= chunkSize) return [cleanText];

    while (start < cleanText.length) {
        let end = start + chunkSize;

        // Cerca l'ultimo spazio per non tagliare le parole a metà
        if (end < cleanText.length) {
            const lastSpace = cleanText.lastIndexOf(' ', end);
            if (lastSpace > start) end = lastSpace;
        }

        const chunk = cleanText.substring(start, end).trim();
        if (chunk) chunks.push(chunk);

        // overlappa un po i vari chunk per non perdere coerenza
        start = end - overlap;
    }
    return chunks;
}