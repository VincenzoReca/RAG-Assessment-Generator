import { createServiceUnavailableError } from '../../../utils/serviceErrors.js';
import {
    normalizeGenerationRequest,
    normalizeCompletionResult
} from './providerUtils.js';

function ensureEndpointUrl(url, envName) {
    if (!url || !String(url).trim()) {
        throw new Error(`Variabile ${envName} mancante.`);
    }

    return String(url).trim();
}

function buildHeaders(apiKey) {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (!apiKey || !String(apiKey).trim()) {
        throw new Error('Variabile AZURE_OPENAI_API_KEY mancante.');
    }

    headers['api-key'] = String(apiKey).trim();
    return headers;
}

async function postAzureOpenAIJson(url, payload) {
    let response;

    try {
        response = await fetch(url, {
            method: 'POST',
            headers: buildHeaders(process.env.AZURE_OPENAI_API_KEY),
            body: JSON.stringify(payload)
        });
    } catch (error) {
        throw createServiceUnavailableError(
            'Il provider AI azure-openai non è attualmente disponibile. Riprova tra poco.',
            'AZURE_OPENAI_UNAVAILABLE',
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

        console.error('[Azure OpenAI Provider] Risposta non valida dal provider:', {
            url,
            status: response.status,
            statusText: response.statusText,
            body: errorBody
        });

        throw createServiceUnavailableError(
            'Il provider AI azure-openai non è attualmente disponibile. Riprova tra poco.',
            'AZURE_OPENAI_UNAVAILABLE'
        );
    }

    return response.json();
}

export async function generateAzureOpenAICompletion(input) {
    const request = normalizeGenerationRequest(input);
    const endpointUrl = ensureEndpointUrl(
        process.env.AZURE_OPENAI_BASE_URL,
        'AZURE_OPENAI_BASE_URL'
    );
    const model = request.model || process.env.AZURE_OPENAI_CHAT_DEPLOYMENT;

    if (!model) {
        throw new Error('Variabile AZURE_OPENAI_CHAT_DEPLOYMENT mancante.');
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

    const data = await postAzureOpenAIJson(endpointUrl, payload);
    const firstChoice = data?.choices?.[0];
    const text = firstChoice?.message?.content;

    if (typeof text !== 'string') {
        throw createServiceUnavailableError(
            'Il provider AI azure-openai ha restituito una risposta non valida.',
            'AZURE_OPENAI_INVALID_RESPONSE'
        );
    }

    return normalizeCompletionResult({
        text,
        raw: data,
        provider: 'azure-openai',
        model: data?.model || model,
        finishReason: firstChoice?.finish_reason || null,
        usage: data?.usage || null,
        responseMode: request.responseMode
    });
}

export async function generateAzureOpenAIText(input) {
    const result = await generateAzureOpenAICompletion(input);
    return result.text;
}
