import { NextResponse } from 'next/server';
import { createUser } from '../../../../Backend/services/userManager.js';
import { sendOTPEmail } from '../../../../Backend/utils/sender2fa.js'
import crypto from 'crypto';

export async function POST(req) {
    try {
        const { email, nome, cognome, password } = await req.json();
        console.log(email, cognome, nome, password);
        
        if (!email || !password || !nome || !cognome) {
            return NextResponse.json({ error: "Dati mancanti" }, { status: 400 });
        }

        const otp = crypto.randomInt(100000, 999999).toString();
        await createUser(password, nome, cognome, email, otp);

        sendOTPEmail(email, otp);
        
        return NextResponse.json({ success: true, message: "Controlla la tua email" });
    } catch (error) {
        return NextResponse.json({ error: "Errore durante la registrazione" }, { status: 500 });
    } 
}