function normalizeMessage(message) {
    if (!message || typeof message !== 'object') {
        throw new Error('Messaggio provider non valido.');
    }

    const role = typeof message.role === 'string' ? message.role.trim() : '';
    const content = typeof message.content === 'string' ? message.content : '';

    if (!role || !content.trim()) {
        throw new Error('Ogni messaggio deve contenere role e content validi.');
    }

    return {
        role,
        content
    };
}

function extractJsonPayload(text) {
    const fencedMatch = text.match(/```json\s*([\s\S]*?)```/i);
    if (fencedMatch) {
        return fencedMatch[1].trim();
    }

    const objectMatch = text.match(/\{[\s\S]*\}/);
    if (objectMatch) {
        return objectMatch[0];
    }

    const arrayMatch = text.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
        return arrayMatch[0];
    }

    return text;
}

export function normalizeGenerationRequest(input) {
    if (typeof input === 'string') {
        return {
            messages: [{ role: 'user', content: input }],
            responseMode: 'text',
            temperature: undefined,
            maxTokens: undefined,
            model: null
        };
    }

    if (!input || typeof input !== 'object') {
        throw new Error('Richiesta al provider AI non valida.');
    }

    let messages = [];

    if (Array.isArray(input.messages) && input.messages.length > 0) {
        messages = input.messages.map(normalizeMessage);
    } else if (typeof input.prompt === 'string' && input.prompt.trim()) {
        messages = [{ role: 'user', content: input.prompt }];
    } else {
        throw new Error('La richiesta al provider AI deve contenere messages oppure prompt.');
    }

    return {
        messages,
        responseMode: input.responseMode === 'json' ? 'json' : 'text',
        temperature: typeof input.temperature === 'number' ? input.temperature : undefined,
        maxTokens: typeof input.maxTokens === 'number' ? input.maxTokens : undefined,
        model: typeof input.model === 'string' && input.model.trim() ? input.model.trim() : null
    };
}

export function buildPromptFromMessages(messages) {
    return messages
        .map((message) => `${message.role.toUpperCase()}:\n${message.content}`)
        .join('\n\n');
}

export function normalizeCompletionResult({
    text,
    raw,
    provider,
    model,
    finishReason = null,
    usage = null,
    responseMode = 'text'
}) {
    const normalizedText = typeof text === 'string' ? text.trim() : '';
    let parsedJson = null;

    if (responseMode === 'json' && normalizedText) {
        try {
            parsedJson = JSON.parse(extractJsonPayload(normalizedText));
        } catch {
            parsedJson = null;
        }
    }

    return {
        text: normalizedText,
        parsedJson,
        raw,
        provider,
        model,
        finishReason,
        usage
    };
}
