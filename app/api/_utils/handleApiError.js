import { NextResponse } from 'next/server';
import { isServiceUnavailableError } from '../../../Backend/utils/serviceErrors.js';

export function handleApiError(error, fallbackMessage = null) {
    if (isServiceUnavailableError(error)) {
        return NextResponse.json({ error: error.message }, { status: 503 });
    }

    const message = fallbackMessage ?? error.message ?? 'errore interno server';
    return NextResponse.json({ error: message }, { status: 500 });
}
