import { NextResponse } from 'next/server';
import { processRAGMessage } from '../../../Backend/services/chatService.js';
import { getMessagesByChatId, deleteAllMessages } from '../../../Backend/services/messageManager.js';
import { refreshChatTitleFromFirstExchange } from '../../../Backend/services/chatTitleService.js';
import { getAuthorizedChat } from '../_utils/authorizeOwnership.js';
import { handleApiError } from '../_utils/handleApiError.js';

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);
        const idChat = searchParams.get('idChat');

        if (!idChat) return NextResponse.json({ error: "idChat mancante" }, { status: 400 });
        const authorized = getAuthorizedChat(req, Number(idChat), 'chat non trovata');
        if (authorized.error) return authorized.error;

        const messaggi = getMessagesByChatId(idChat);
        return NextResponse.json({ success: true, data: messaggi });

    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        const body = await req.json();
        const { idChat, testo, selectedSources } = body; 

        if (!idChat || !testo) {
            return NextResponse.json({ error: "dati mancanti" }, { status: 400 });
        }
        const authorized = getAuthorizedChat(req, Number(idChat), 'chat non trovata');
        if (authorized.error) return authorized.error;

        const rispostaAI = await processRAGMessage(idChat, testo, selectedSources || []);
        const chatTitleResult = await refreshChatTitleFromFirstExchange(idChat, testo, rispostaAI);

        return NextResponse.json({
            success: true,
            risposta: rispostaAI,
            chatTitleUpdated: chatTitleResult.updated,
            chatTitle: chatTitleResult.title
        }, { status: 201 });

    } catch (error) {
        console.error("errore post messaggio:", error);
        return handleApiError(error, "errore generazione risposta");
    }
}

export async function DELETE(req) {
    try {
        const { searchParams } = new URL(req.url);
        const idChat = searchParams.get('idChat');

        if (!idChat) {
            return NextResponse.json({ error: "idChat mancante" }, { status: 400 });
        }
        const authorized = getAuthorizedChat(req, Number(idChat), 'chat non trovata');
        if (authorized.error) return authorized.error;

        deleteAllMessages(idChat);

        return NextResponse.json({ success: true, message: "chat svuotata" });

    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
