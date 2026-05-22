import { NextResponse } from 'next/server';
import { updateChat, deleteChat } from '../../../../Backend/services/chatManager.js';
import { getAuthorizedChat } from '../../_utils/authorizeOwnership.js';

export async function GET(req, { params }) {
    try {
        const resolvedParams = await params;
        const id = parseInt(resolvedParams.id, 10);
        const authorized = getAuthorizedChat(req, id, 'Chat non trovata');
        if (authorized.error) return authorized.error;
        return NextResponse.json({ success: true, data: authorized.chat });

    } catch (error) {
        console.error("Errore GET chat:", error);
        return NextResponse.json({ error: error.message, stack: error.stack }, { status: 500 });
    }
}

export async function PATCH(request, { params }) {
    try {
        const resolvedParams = await params;
        const id = parseInt(resolvedParams.id, 10);
        const authorized = getAuthorizedChat(request, id, 'chat non trovata');
        if (authorized.error) return authorized.error;
        
        const body = await request.json();
        const { titolo } = body;
        
        if (!titolo) return NextResponse.json({ error: "titolo mancante" }, { status: 400 });

        const success = updateChat(id, titolo);
        if (success) {
            return NextResponse.json({ success: true });
        } else {
            return NextResponse.json({ error: "chat non trovata" }, { status: 404 });
        }
    } catch (error) {
        console.error("Errore PATCH chat:", error);
        return NextResponse.json({ error: error.message, stack: error.stack }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        const resolvedParams = await params;
        const id = parseInt(resolvedParams.id, 10);
        const authorized = getAuthorizedChat(request, id, 'chat non trovata');
        if (authorized.error) return authorized.error;
        
        const success = deleteChat(id);
        if (success) {
            return NextResponse.json({ success: true });
        } else {
            return NextResponse.json({ error: "chat non trovata" }, { status: 404 });
        }
    } catch (error) {
        console.error("Errore DELETE chat:", error);
        return NextResponse.json({ error: error.message, stack: error.stack }, { status: 500 });
    }
}
