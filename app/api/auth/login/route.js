import { NextResponse } from 'next/server';
import { authUser } from '../../../../Backend/services/userManager.js';
import jwt from 'jsonwebtoken';

export async function POST(request) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json({ error: "Email e password obbligatori" }, { status: 400 });
        }

        const user = await authUser(email, password);

        if (!user) {
            return NextResponse.json({ error: "Credenziali errate o inesistenti" }, { status: 401 });
        }

        // payload essenziale senza dati sensibili
        const token = jwt.sign(
            { userId: user.IDUtente, email: user.Mail },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        const response = NextResponse.json({ success: true, user: { email: user.Mail, nome: user.Nome } });

        // impostazione cookie di sicurezza
        response.cookies.set({
            name: 'auth_token',
            value: token,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 60 * 60 * 24,
            path: '/',
        });

        return response;
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}