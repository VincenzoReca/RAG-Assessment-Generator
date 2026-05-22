import { NextResponse } from 'next/server';
import { getChatById } from '../../../Backend/services/chatManager.js';
import { getGeneratedAssessmentById } from '../../../Backend/services/assessmentManager.js';
import { getFonteById } from '../../../Backend/services/fonteManager.js';
import { getMessageById } from '../../../Backend/services/messageManager.js';
import { getUserById } from '../../../Backend/services/userManager.js';
import { requireAuth } from './requireAuth.js';

function notFoundResponse(message) {
    return {
        error: NextResponse.json({ error: message }, { status: 404 })
    };
}

export function getAuthorizedUser(request, idUtente, notFoundMessage = 'Utente non trovato') {
    const auth = requireAuth(request);
    if (auth.error) return auth;

    const user = getUserById(idUtente);
    if (!user || Number(user.IDUtente) !== Number(auth.decoded.userId)) {
        return notFoundResponse(notFoundMessage);
    }

    return { ...auth, user };
}

export function getAuthorizedChat(request, idChat, notFoundMessage = 'chat non trovata') {
    const auth = requireAuth(request);
    if (auth.error) return auth;

    const chat = getChatById(idChat);
    if (!chat || Number(chat.IDUtente) !== Number(auth.decoded.userId)) {
        return notFoundResponse(notFoundMessage);
    }

    return { ...auth, chat };
}

export function getAuthorizedSource(request, idFonte, notFoundMessage = 'fonte non trovata') {
    const auth = requireAuth(request);
    if (auth.error) return auth;

    const source = getFonteById(idFonte);
    if (!source) {
        return notFoundResponse(notFoundMessage);
    }

    const chat = getChatById(source.IDChat);
    if (!chat || Number(chat.IDUtente) !== Number(auth.decoded.userId)) {
        return notFoundResponse(notFoundMessage);
    }

    return { ...auth, source, chat };
}

export function getAuthorizedMessage(request, idMessaggio, notFoundMessage = 'messaggio non trovato') {
    const auth = requireAuth(request);
    if (auth.error) return auth;

    const message = getMessageById(idMessaggio);
    if (!message) {
        return notFoundResponse(notFoundMessage);
    }

    const chat = getChatById(message.IDChat);
    if (!chat || Number(chat.IDUtente) !== Number(auth.decoded.userId)) {
        return notFoundResponse(notFoundMessage);
    }

    return { ...auth, message, chat };
}

export function getAuthorizedAssessment(request, idAssessment, notFoundMessage = 'assessment non trovato') {
    const auth = requireAuth(request);
    if (auth.error) return auth;

    const assessment = getGeneratedAssessmentById(idAssessment);
    if (!assessment) {
        return notFoundResponse(notFoundMessage);
    }

    const chat = getChatById(assessment.IDChat);
    if (!chat || Number(chat.IDUtente) !== Number(auth.decoded.userId)) {
        return notFoundResponse(notFoundMessage);
    }

    return { ...auth, assessment, chat };
}
