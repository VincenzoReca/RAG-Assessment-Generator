import { createServiceUnavailableError } from '../../../utils/serviceErrors.js';
import {
    buildPromptFromMessages,
    normalizeGenerationRequest,
    normalizeCompletionResult
} from './providerUtils.js';

async function postToLocalProvider(url, payload) {
    let response;

    try {
        response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch (error) {
        throw createServiceUnavailableError(
            'Il provider AI locale non è attualmente disponibile. Riprova tra poco.',
            'LOCAL_AI_UNAVAILABLE',
            error
        );
    }

    if (!response.ok) {
        throw createServiceUnavailableError(
            'Il provider AI locale non è attualmente disponibile. Riprova tra poco.',
            'LOCAL_AI_UNAVAILABLE'
        );
    }

    return response.json();
}

export async function generateLocalCompletion(input) {
    const request = normalizeGenerationRequest(input);
    const data = await postToLocalProvider(process.env.LOCAL_LLM_URL, {
        model: process.env.LOCAL_LLM_MODEL,
        prompt: buildPromptFromMessages(request.messages),
        stream: false
    });

    return normalizeCompletionResult({
        text: data.response,
        raw: data,
        provider: 'local',
        model: process.env.LOCAL_LLM_MODEL || null,
        responseMode: request.responseMode
    });
}

export async function generateLocalText(prompt) {
    const result = await generateLocalCompletion(prompt);
    return result.text;
}

export async function generateLocalEmbedding(text) {
    const data = await postToLocalProvider(process.env.LOCAL_EMBEDDING_URL, {
        model: process.env.LOCAL_EMBEDDING_MODEL,
        prompt: text
    });
    return data.embedding;
}
