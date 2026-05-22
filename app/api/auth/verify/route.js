import { NextResponse } from 'next/server';
import { verifyOTP } from '../../../../Backend/services/userManager.js';

export async function POST(request) {

    const { email, otp } = await request.json();

    const isValid = verifyOTP(email, otp);

    if (isValid) {
        return NextResponse.json({ success: true, message: "Account verificato" });
    } else {
        return NextResponse.json({ error: "OTP non valido" }, { status: 400 });
    }
}