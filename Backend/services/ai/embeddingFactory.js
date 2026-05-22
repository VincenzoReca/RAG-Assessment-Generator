import { generateGeminiEmbedding } from './providers/geminiProvider.js';
import { generateLocalEmbedding } from './providers/localProvider.js';
import { generateOpenAICompatibleEmbedding } from './providers/openaiCompatibleProvider.js';

export async function generateEmbedding(text) {
    const provider = process.env.EMBEDDING_PROVIDER;

    if (provider === 'gemini') {
        return await generateGeminiEmbedding(text);
    }
    if (provider === 'openai-compatible') {
        return await generateOpenAICompatibleEmbedding(text);
    }
    if (provider === 'local') {
        return await generateLocalEmbedding(text);
    }

    throw new Error(`provider embedding ${provider} non supportato`);
}
