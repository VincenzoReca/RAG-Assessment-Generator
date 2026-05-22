import { generateEmbedding } from './ai/embeddingFactory.js';
import { generateRagText } from './ai/llmTaskRouter.js';
import { searchContext } from './vector/vectorFactory.js';
import { createMessage } from './messageManager.js';

export async function processRAGMessage(idChat, domanda, fontiSelezionate = []) {
    try {
        createMessage(idChat, 'user', domanda);

        const queryVector = await generateEmbedding(domanda);
        const contextDocs = await searchContext(queryVector, idChat, fontiSelezionate);
        
        let contextText = "";
        if (contextDocs.length > 0) {
            contextText = contextDocs.join("\n\n---\n\n");
        }

        const prompt = `
            Sei un assistente esperto. Rispondi usando SOLO il contesto fornito.
            Se la risposta non è nel contesto, dillo chiaramente.
            
            CONTESTO:
            ${contextText}

            DOMANDA:
            ${domanda}
            
            RISPOSTA:
        `;

        const textResponse = await generateRagText(prompt);
        createMessage(idChat, 'RAG', textResponse);

        return textResponse;

    } catch (error) {
        console.error("Errore processo RAG:", error);
        throw error;
    }
}

export async function processStatelessMessage(idChat, domanda) {
    try {
        const queryVector = await generateEmbedding(domanda);
        const contextDocs = await searchContext(queryVector, idChat, []);
        
        let contextText = "";
        if (contextDocs.length > 0) {
            contextText = contextDocs.join("\n\n---\n\n");
        }

        const prompt = `
            Sei un assistente esperto. Rispondi usando SOLO il contesto fornito.
            Se la risposta non è nel contesto, dillo chiaramente.
            
            CONTESTO:
            ${contextText}

            DOMANDA:
            ${domanda}
            
            RISPOSTA:
        `;

        return await generateRagText(prompt);

    } catch (error) {
        console.error("Errore processo RAG Stateless:", error);
        throw error;
    }
}
