import { NextResponse } from 'next/server';

export async function POST() {
    try {
        const response = NextResponse.json({ 
            success: true, 
            message: "Logout effettuato con successo" 
        });

        // sovrascrive il cookie impostando una data di scadenza passata
        response.cookies.set('auth_token', '', { 
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            expires: new Date(0), // data nel passato = cancellazione immediata
            path: '/' 
        });

        return response;
    } catch (error) {
        return NextResponse.json(
            { success: false, error: "Errore durante il logout" }, 
            { status: 500 }
        );
    }
}