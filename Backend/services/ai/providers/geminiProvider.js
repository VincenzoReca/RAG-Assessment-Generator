import { GoogleGenerativeAI } from "@google/generative-ai";
import { createServiceUnavailableError } from '../../../utils/serviceErrors.js';
import {
    buildPromptFromMessages,
    normalizeGenerationRequest,
    normalizeCompletionResult
} from './providerUtils.js';

export async function generateGeminiCompletion(input) {
    const request = normalizeGenerationRequest(input);

    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const modelName = request.model || process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash";
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(buildPromptFromMessages(request.messages));
        const response = result.response;

        return normalizeCompletionResult({
            text: response.text(),
            raw: response,
            provider: 'gemini',
            model: modelName,
            finishReason: response?.candidates?.[0]?.finishReason || null,
            usage: response?.usageMetadata || null,
            responseMode: request.responseMode
        });
    } catch (error) {
        throw createServiceUnavailableError(
            'Il provider AI non è attualmente disponibile. Riprova tra poco.',
            'GEMINI_UNAVAILABLE',
            error
        );
    }
}

export async function generateGeminiText(prompt) {
    const result = await generateGeminiCompletion(prompt);
    return result.text;
}

export async function generateGeminiEmbedding(text) {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({
            model: process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001"
        });
        const cleanText = text.replace(/\n/g, " ");
        const result = await model.embedContent(cleanText);
        return result.embedding.values;
    } catch (error) {
        throw createServiceUnavailableError(
            'Il provider AI non è attualmente disponibile. Riprova tra poco.',
            'GEMINI_UNAVAILABLE',
            error
        );
    }
}
