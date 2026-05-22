import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

export function requireAuth(request) {
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
        return {
            error: NextResponse.json({ error: 'non autorizzato' }, { status: 401 })
        };
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return { decoded };
    } catch {
        return {
            error: NextResponse.json({ error: 'non autorizzato' }, { status: 401 })
        };
    }
}
