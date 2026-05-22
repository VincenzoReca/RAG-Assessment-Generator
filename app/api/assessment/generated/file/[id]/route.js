import fs from 'fs';
import { NextResponse } from 'next/server';
import { deleteGeneratedAssessment } from '../../../../../../Backend/services/assessmentManager.js';
import { getAuthorizedAssessment } from '../../../../_utils/authorizeOwnership.js';

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const authorized = getAuthorizedAssessment(request, Number(id));
        if (authorized.error) return authorized.error;

        const fileBuffer = fs.readFileSync(authorized.assessment.FilePath);
        return new NextResponse(fileBuffer, {
            status: 200,
            headers: {
                'Content-Type': 'application/octet-stream',
                'Content-Disposition': `attachment; filename="${authorized.assessment.Nome}"`
            }
        });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        const { id } = await params;
        const authorized = getAuthorizedAssessment(request, Number(id));
        if (authorized.error) return authorized.error;

        const deleted = deleteGeneratedAssessment(Number(id));
        if (!deleted) {
            return NextResponse.json({ error: 'assessment non trovato' }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
