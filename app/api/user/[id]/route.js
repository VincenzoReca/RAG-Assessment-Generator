import { NextResponse } from 'next/server';
import { updateUser, deleteUser } from '../../../../Backend/services/userManager.js';
import { getAuthorizedUser } from '../../_utils/authorizeOwnership.js';

//get di un singolo utente by id
export async function GET(req, { params }) {
    try {
        const resolvedParams = await params;
        const id = resolvedParams.id;
        const authorized = getAuthorizedUser(req, id, 'Utente non trovato');
        if (authorized.error) return authorized.error;
        return NextResponse.json({ success: true, data: authorized.user });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

//aggiorna informazioni utente
export async function PUT(req, { params }) {
    try {
        const resolvedParams = await params;
        const id = resolvedParams.id;
        const authorized = getAuthorizedUser(req, id, 'Utente non trovato');
        if (authorized.error) return authorized.error;
        const body = await req.json();
        const updated = updateUser(id, body);

        if (!updated) {
            return NextResponse.json({ error: "Utente non trovato o modifica fallita" }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: "Utente aggiornato" });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

//Elimina un utente by id
export async function DELETE(req, { params }) {
    try {
        const resolvedParams = await params;
        const id = resolvedParams.id;
        const authorized = getAuthorizedUser(req, id, 'Utente non trovato');
        if (authorized.error) return authorized.error;

        const deleted = deleteUser(id);

        if (!deleted) {
            return NextResponse.json({ error: "Utente non trovato" }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: "Utente eliminato" });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
