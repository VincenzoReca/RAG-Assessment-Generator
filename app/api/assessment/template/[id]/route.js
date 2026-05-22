import { NextResponse } from 'next/server';
import { getAssessmentTemplateByChatId, deleteAssessmentTemplateByChatId } from '../../../../../Backend/services/assessmentTemplateManager.js';
import { saveAssessmentTemplate } from '../../../../../Backend/services/assessmentTemplateService.js';
import { getAuthorizedChat } from '../../../_utils/authorizeOwnership.js';

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const authorized = getAuthorizedChat(request, Number(id));
        if (authorized.error) return authorized.error;

        const template = getAssessmentTemplateByChatId(id);
        return NextResponse.json({ success: true, data: template || null });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request, { params }) {
    try {
        const { id } = await params;
        const authorized = getAuthorizedChat(request, Number(id));
        if (authorized.error) return authorized.error;

        const formData = await request.formData();
        const file = formData.get('file');

        if (!file) {
            return NextResponse.json({ error: 'file mancante' }, { status: 400 });
        }

        const template = await saveAssessmentTemplate(id, file);
        return NextResponse.json({ success: true, data: template });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        const { id } = await params;
        const authorized = getAuthorizedChat(request, Number(id));
        if (authorized.error) return authorized.error;

        const deleted = deleteAssessmentTemplateByChatId(id);
        if (!deleted) {
            return NextResponse.json({ error: 'assessment non trovato' }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
