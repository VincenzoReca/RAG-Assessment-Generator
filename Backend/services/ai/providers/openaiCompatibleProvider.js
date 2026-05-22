import { createServiceUnavailableError } from '../../../utils/serviceErrors.js';
import {
    normalizeGenerationRequest,
    normalizeCompletionResult
} from './providerUtils.js';

function ensureEndpointUrl(url, envName) {
    if (!url || !String(url).trim()) {
        throw new Error(`Variabile ${envName} mancante.`);
    }

    return String(url).trim().replace(/\/+$/, '');
}

function buildHeaders(apiKey) {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
    }

    return headers;
}

async function postOpenAICompatibleJson(url, payload) {
    let response;

    try {
        response = await fetch(url, {
            method: 'POST',
            headers: buildHeaders(process.env.OPENAI_COMPATIBLE_API_KEY),
            body: JSON.stringify(payload)
        });
    } catch (error) {
        throw createServiceUnavailableError(
            'Il provider AI openai-compatible non è attualmente disponibile. Riprova tra poco.',
            'OPENAI_COMPATIBLE_UNAVAILABLE',
            error
        );
    }

    if (!response.ok) {
        let errorBody = '';

        try {
            errorBody = await response.text();
        } catch {
            errorBody = '';
        }

        console.error('[OpenAI Compatible Provider] Risposta non valida dal provider:', {
            url,
            status: response.status,
            statusText: response.statusText,
            body: errorBody
        });

        throw createServiceUnavailableError(
            'Il provider AI openai-compatible non è attualmente disponibile. Riprova tra poco.',
            'OPENAI_COMPATIBLE_UNAVAILABLE'
        );
    }

    return response.json();
}

export async function generateOpenAICompatibleCompletion(input) {
    const request = normalizeGenerationRequest(input);
    const endpointUrl = ensureEndpointUrl(
        process.env.OPENAI_COMPATIBLE_BASE_URL,
        'OPENAI_COMPATIBLE_BASE_URL'
    );
    const model = request.model || process.env.OPENAI_COMPATIBLE_CHAT_MODEL;

    if (!model) {
        throw new Error('Variabile OPENAI_COMPATIBLE_CHAT_MODEL mancante.');
    }

    const payload = {
        model,
        messages: request.messages,
        stream: false
    };

    if (typeof request.temperature === 'number') {
        payload.temperature = request.temperature;
    }

    if (typeof request.maxTokens === 'number') {
        payload.max_tokens = request.maxTokens;
    }

    const data = await postOpenAICompatibleJson(endpointUrl, payload);
    const firstChoice = data?.choices?.[0];
    const text = firstChoice?.message?.content;

    if (typeof text !== 'string') {
        throw createServiceUnavailableError(
            'Il provider AI openai-compatible ha restituito una risposta non valida.',
            'OPENAI_COMPATIBLE_INVALID_RESPONSE'
        );
    }

    return normalizeCompletionResult({
        text,
        raw: data,
        provider: 'openai-compatible',
        model: data?.model || model,
        finishReason: firstChoice?.finish_reason || null,
        usage: data?.usage || null,
        responseMode: request.responseMode
    });
}

export async function generateOpenAICompatibleText(input) {
    const result = await generateOpenAICompatibleCompletion(input);
    return result.text;
}

export async function generateOpenAICompatibleEmbedding(text) {
    const endpointUrl = ensureEndpointUrl(
        process.env.OPENAI_COMPATIBLE_EMBEDDING_BASE_URL,
        'OPENAI_COMPATIBLE_EMBEDDING_BASE_URL'
    );
    const model = process.env.OPENAI_COMPATIBLE_EMBEDDING_MODEL;

    if (!model) {
        throw new Error('Variabile OPENAI_COMPATIBLE_EMBEDDING_MODEL mancante.');
    }

    const data = await postOpenAICompatibleJson(endpointUrl, {
        model,
        input: text
    });

    const vector = data?.data?.[0]?.embedding;

    if (!Array.isArray(vector)) {
        throw createServiceUnavailableError(
            'Il provider embedding openai-compatible ha restituito una risposta non valida.',
            'OPENAI_COMPATIBLE_INVALID_EMBEDDING_RESPONSE'
        );
    }

    return vector;
}
