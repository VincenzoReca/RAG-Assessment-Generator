import { NextResponse } from 'next/server';
import { deleteMessage } from '../../../../Backend/services/messageManager.js';
import { getAuthorizedMessage } from '../../_utils/authorizeOwnership.js';

export async function DELETE(req, { params }) {
    try {
        const resolvedParams = await params;
        const id = parseInt(resolvedParams.id, 10);
        const authorized = getAuthorizedMessage(req, id, 'messaggio non trovato');
        if (authorized.error) return authorized.error;

        const deleted = deleteMessage(id);

        if (!deleted) {
            return NextResponse.json({ error: "messaggio non trovato" }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: "messaggio eliminato" });

    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
