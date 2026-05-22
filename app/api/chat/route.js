import { NextResponse } from 'next/server'
import { createChat, getUserChats } from '../../../Backend/services/chatManager'
import { requireAuth } from '../_utils/requireAuth.js'

export async function GET(request) {
    try {
        const auth = requireAuth(request)
        if (auth.error) return auth.error
        const decoded = auth.decoded
        const idUtente = decoded.userId

        const chats = getUserChats(idUtente)
        return NextResponse.json({ success: true, data: chats })
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request) {
    try {
        const auth = requireAuth(request)
        if (auth.error) return auth.error
        const decoded = auth.decoded
        const idUtente = decoded.userId

        const body = await request.json()
        const { titolo, azienda } = body
        
        const titoloChat = titolo || "nuova chat"

        try {
            const idChat = createChat(idUtente, titoloChat, azienda)
            return NextResponse.json({ success: true, message: "chat creata", idChat: idChat }, { status: 201 })
        } catch (err) {
            if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
                return NextResponse.json({ error: "utente non valido" }, { status: 400 })
            }
            throw err
        }
    } catch (error) {
        return NextResponse.json({ error: "errore interno server" }, { status: 500 })
    }
}
