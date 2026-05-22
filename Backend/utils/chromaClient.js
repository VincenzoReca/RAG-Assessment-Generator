import { ChromaClient } from 'chromadb';
import { createServiceUnavailableError } from './serviceErrors.js';

const chromaHost = process.env.CHROMA_HOST || "localhost";
const chromaPort = parseInt(process.env.CHROMA_PORT || "8000");

const client = new ChromaClient({
    host: chromaHost,
    port: chromaPort
});

const cachedCollections = new Map();

function sanitizeCollectionPart(value, fallback) {
    const normalized = String(value || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');

    return normalized || fallback;
}

function getEmbeddingCollectionConfig() {
    const provider = process.env.EMBEDDING_PROVIDER || 'unknown';

    if (provider === 'gemini') {
        return {
            provider,
            model: process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001'
        };
    }

    if (provider === 'openai-compatible') {
        return {
            provider,
            model: process.env.OPENAI_COMPATIBLE_EMBEDDING_MODEL || 'openai-compatible'
        };
    }

    if (provider === 'local') {
        return {
            provider,
            model: process.env.LOCAL_EMBEDDING_MODEL || 'local'
        };
    }

    return {
        provider,
        model: 'default'
    };
}

export function getCollectionName() {
    const config = getEmbeddingCollectionConfig();
    const providerPart = sanitizeCollectionPart(config.provider, 'provider');
    const modelPart = sanitizeCollectionPart(config.model, 'model');

    return `rag_chunks_${providerPart}_${modelPart}`;
}

export async function getCollection() {
    const collectionName = getCollectionName();

    if (cachedCollections.has(collectionName)) {
        return cachedCollections.get(collectionName);
    }

    try {
        const collection = await client.getOrCreateCollection({
            name: collectionName,
            embeddingFunction: null,
            metadata: { "hnsw:space": "cosine" }
        });

        cachedCollections.set(collectionName, collection);
        return collection;
    } catch (error) {
        console.error("Errore gestione collezione Chroma:", error);
        throw createServiceUnavailableError(
            'Il servizio di retrieval non è attualmente disponibile. Riprova tra poco.',
            'CHROMA_UNAVAILABLE',
            error
        );
    }
}

export async function deleteChunksBySourceId(idFonte) {
    const collection = await getCollection();
    await collection.delete({
        where: { "idFonte": Number(idFonte) }
    });
}
