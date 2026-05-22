import { NextResponse } from 'next/server';
import { getAuthorizedChat } from '../_utils/authorizeOwnership.js';
import { handleApiError } from '../_utils/handleApiError.js';
import { createSourceForChat, listSourcesByChatId } from '../_utils/sourceRequests.js';

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);
        const idChat = searchParams.get('idChat');
        
        if (!idChat) return NextResponse.json({ error: "idChat mancante" }, { status: 400 });
        const authorized = getAuthorizedChat(req, Number(idChat), 'chat non trovata');
        if (authorized.error) return authorized.error;

        const fonti = listSourcesByChatId(idChat);
        return NextResponse.json({ success: true, data: fonti });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        const formData = await req.formData();
        const idChat = formData.get('idChat');
        const tipo = formData.get('tipo');

        if (!idChat || !tipo) {
            return NextResponse.json({ error: "dati mancanti" }, { status: 400 });
        }
        const authorized = getAuthorizedChat(req, Number(idChat), 'chat non trovata');
        if (authorized.error) return authorized.error;

        let idFonte;

        try {
            idFonte = await createSourceForChat(idChat, formData, {
                requireTextContent: true,
                requireFile: true,
                rejectUnsupportedType: true
            });
        } catch (error) {
            if (error.message === 'contenuto mancante' || error.message === 'file mancante' || error.message === 'tipo non supportato') {
                return NextResponse.json({ error: error.message }, { status: 400 });
            }
            throw error;
        }

        if (idFonte === null) {
            return NextResponse.json({ error: "tipo non supportato" }, { status: 400 });
        }

        return NextResponse.json({ success: true, idFonte });
    } catch (error) {
        console.error("errore caricamento fonte:", error);
        return handleApiError(error);
    }
}
