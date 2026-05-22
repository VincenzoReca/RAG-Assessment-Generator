import { generateGeminiCompletion } from './providers/geminiProvider.js';
import { generateLocalCompletion } from './providers/localProvider.js';
import { generateOpenAICompatibleCompletion } from './providers/openaiCompatibleProvider.js';
import { generateAzureOpenAICompletion } from './providers/azureOpenAIProvider.js';

export async function generateCompletionWithProvider(provider, input) {
    if (provider === 'gemini') {
        return await generateGeminiCompletion(input);
    }
    if (provider === 'openai-compatible') {
        return await generateOpenAICompatibleCompletion(input);
    }
    if (provider === 'azure-openai') {
        return await generateAzureOpenAICompletion(input);
    }
    if (provider === 'local') {
        return await generateLocalCompletion(input);
    }

    throw new Error(`provider llm ${provider} non supportato`);
}

export async function generateCompletion(input) {
    const provider = process.env.LLM_PROVIDER;
    return await generateCompletionWithProvider(provider, input);
}

export async function generateTextWithProvider(provider, input) {
    const result = await generateCompletionWithProvider(provider, input);
    return result.text;
}

export async function generateText(input) {
    const result = await generateCompletion(input);
    return result.text;
}
