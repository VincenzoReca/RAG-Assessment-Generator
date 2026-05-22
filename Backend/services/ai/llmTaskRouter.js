import { generateTextWithProvider } from './llmFactory.js';

function getProvider(envName) {
    const configured = process.env[envName];
    if (configured && String(configured).trim()) {
        return String(configured).trim();
    }

    const fallback = process.env.LLM_PROVIDER;
    if (fallback && String(fallback).trim()) {
        return String(fallback).trim();
    }

    throw new Error(`Variabile ${envName} mancante e nessun LLM_PROVIDER di fallback configurato.`);
}

async function generateTaskText(envName, input) {
    const provider = getProvider(envName);
    return await generateTextWithProvider(provider, input);
}

export async function generateRagText(input) {
    return await generateTaskText('LLM_PROVIDER_CHAT', input);
}

export async function generateAssessmentText(input) {
    return await generateTaskText('LLM_PROVIDER_ASSESSMENT', input);
}

export async function generateChatTitleText(input) {
    return await generateTaskText('LLM_PROVIDER_CHAT_TITLE', input);
}

export async function generateSourceTitleText(input) {
    return await generateTaskText('LLM_PROVIDER_SOURCE_TITLE', input);
}

export async function generateSourceSummaryText(input) {
    return await generateTaskText('LLM_PROVIDER_SOURCE_SUMMARY', input);
}
