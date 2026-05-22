import { NextResponse } from 'next/server';
import { getGeneratedAssessmentsByChatId } from '../../../../../Backend/services/assessmentManager.js';
import { generateAssessmentFromTemplate } from '../../../../../Backend/services/assessmentGenerationService.js';
import { getAuthorizedChat } from '../../../_utils/authorizeOwnership.js';
import { handleApiError } from '../../../_utils/handleApiError.js';

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const authorized = getAuthorizedChat(request, Number(id));
        if (authorized.error) return authorized.error;

        const generatedAssessments = getGeneratedAssessmentsByChatId(id);
        return NextResponse.json({ success: true, data: generatedAssessments });
    } catch (error) {
        return handleApiError(error);
    }
}

export async function POST(request, { params }) {
    try {
        const { id } = await params;
        const authorized = getAuthorizedChat(request, Number(id));
        if (authorized.error) return authorized.error;

        const body = await request.json();
        const selectedSourceIds = Array.isArray(body.selectedSourceIds) ? body.selectedSourceIds : [];

        const generatedAssessment = await generateAssessmentFromTemplate(Number(id), selectedSourceIds);
        return NextResponse.json({ success: true, data: generatedAssessment }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
