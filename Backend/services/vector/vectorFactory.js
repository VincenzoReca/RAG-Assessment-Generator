import { queryChroma } from './providers/chromaProvider.js';

export async function searchContext(queryVector, idChat, fontiSelezionate = []) {
    const provider = process.env.VECTOR_DB_PROVIDER || 'chroma';
    
    if (provider === 'chroma') {
        return await queryChroma(queryVector, idChat, fontiSelezionate);
    }

    throw new Error(`Vector DB ${provider} non supportato.`);
}