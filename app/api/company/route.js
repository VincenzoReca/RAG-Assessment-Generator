import { NextResponse } from 'next/server';
import { updateCompanyName } from '../../../Backend/services/chatManager.js';
import { requireAuth } from '../_utils/requireAuth.js';

export async function PATCH(request) {
    try {
        const auth = requireAuth(request);
        if (auth.error) return auth.error;
        const decoded = auth.decoded;
        const idUtente = decoded.userId;

        const body = await request.json();
        const { oldName, newName } = body;

        if (!oldName || !newName) return NextResponse.json({ error: "dati mancanti" }, { status: 400 });

        const success = updateCompanyName(idUtente, oldName, newName);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("errore patch azienda:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
