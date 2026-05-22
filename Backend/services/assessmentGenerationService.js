import path from 'path';
import { generateAssessmentText } from './ai/llmTaskRouter.js';
import { generateEmbedding } from './ai/embeddingFactory.js';
import { searchContext } from './vector/vectorFactory.js';
import { getAssessmentTemplateByChatId } from './assessmentTemplateManager.js';
import { createGeneratedAssessment } from './assessmentManager.js';
import { buildAssessmentInstructionContext } from './assessmentInstructionService.js';
import {
    applyAssessmentAnswers,
    readAssessmentStructure,
    stringifyAssessmentStructure
} from '../utils/assessmentWorkbook.js';
import { buildGeneratedPath } from '../utils/assessmentStorage.js';

/**
 * Cerca un blocco JSON bilanciato dentro una risposta del modello.
 * Serve perché il modello potrebbe aggiungere testo prima/dopo il JSON.
 */
function findBalancedJsonBlock(text) {
    const normalized = String(text || '');
    const start = normalized.search(/[\[{]/);

    if (start === -1) return null;

    const opening = normalized[start];
    const closing = opening === '{' ? '}' : ']';

    let depth = 0;
    let inString = false;
    let isEscaped = false;

    for (let index = start; index < normalized.length; index++) {
        const char = normalized[index];

        if (inString) {
            if (isEscaped) {
                isEscaped = false;
                continue;
            }

            if (char === '\\') {
                isEscaped = true;
                continue;
            }

            if (char === '"') {
                inString = false;
            }

            continue;
        }

        if (char === '"') {
            inString = true;
            continue;
        }

        if (char === opening) {
            depth += 1;
            continue;
        }

        if (char === closing) {
            depth -= 1;
            if (depth === 0) {
                return normalized.slice(start, index + 1).trim();
            }
        }
    }

    return null;
}

function extractJsonPayload(text) {
    const fencedMatch = String(text || '').match(/```json\s*([\s\S]*?)```/i);
    if (fencedMatch) return fencedMatch[1].trim();

    const balancedBlock = findBalancedJsonBlock(text);
    if (balancedBlock) return balancedBlock;

    throw new Error('Il modello non ha restituito un payload JSON valido.');
}

function safeJsonParse(text, fallbackMessage = 'Payload JSON non valido.') {
    try {
        return JSON.parse(extractJsonPayload(text));
    } catch (error) {
        throw new Error(`${fallbackMessage} Dettaglio: ${error.message}`);
    }
}

function normalizeAnswer(value) {
    const normalized = String(value || '').trim().toLowerCase();

    if (['yes', 'y', 'si', 'sì'].includes(normalized)) return 'Yes';
    if (['no', 'n'].includes(normalized)) return 'No';
    if (['n.a.', 'na', 'n/a', 'not applicable', 'not applicabile'].includes(normalized)) return 'N.A.';

    return String(value || '').trim();
}

function cleanText(value) {
    if (value === null || value === undefined) return '';
    return String(value).trim();
}

function normalizeConfidence(value) {
    const numeric = Number.parseInt(value, 10);

    if (Number.isNaN(numeric)) return 3;
    if (numeric < 1) return 1;
    if (numeric > 5) return 5;

    return numeric;
}

function normalizeReasonCategory(value) {
    const normalized = String(value || '').trim().toLowerCase();

    const allowed = new Set([
        'fully_supported',
        'explicit_gap',
        'partial_coverage',
        'missing_evidence',
        'valid_na',
        'invalid_na',
        'ambiguous'
    ]);

    return allowed.has(normalized) ? normalized : 'ambiguous';
}

/**
 * Confidence range.
 *
 * Rispetto al semplice "cap", questa funzione forza la confidence dentro
 * un intervallo coerente con la categoria di ragionamento.
 *
 * Esempio:
 * - partial_coverage non può essere 5;
 * - missing_evidence non può essere 5;
 * - explicit_gap non dovrebbe essere 1 se il vendor ammette chiaramente il gap.
 */
function applyConfidenceRange(confidence, reasonCategory) {
    const value = normalizeConfidence(confidence);

    const ranges = {
        fully_supported: { min: 4, max: 5 },
        explicit_gap: { min: 4, max: 5 },
        partial_coverage: { min: 3, max: 4 },
        missing_evidence: { min: 2, max: 3 },
        valid_na: { min: 4, max: 5 },
        invalid_na: { min: 4, max: 5 },
        ambiguous: { min: 1, max: 2 }
    };

    const range = ranges[reasonCategory] ?? { min: 2, max: 3 };

    return Math.max(range.min, Math.min(value, range.max));
}

function normalizeEvidence(value) {
    const text = cleanText(value);

    if (!text) return '';

    /**
     * Limite difensivo.
     * Il prompt chiede evidence breve, ma questo evita celle enormi
     * nel caso in cui il modello sia troppo verboso.
     */
    const maxLength = 220;

    if (text.length <= maxLength) return text;

    return `${text.slice(0, maxLength).trim()}...`;
}

/**
 * Riconosce se la riga riguarda VAPT / penetration testing / vulnerability assessment.
 * Questa informazione serve per rafforzare il prompt con logica evidence-gated.
 */
function isEvidenceGatedVaptRow(row) {
    const haystack = [
        row.controlId,
        row.securityDomain,
        row.question,
        row.subControlId,
        row.subControl,
        row.vendorComment
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

    return [
        'vapt',
        'penetration test',
        'penetration testing',
        'pentest',
        'pen test',
        'vulnerability assessment',
        'vulnerability scan',
        'security testing',
        'cvss',
        'retest',
        'critical finding',
        'high finding'
    ].some((keyword) => haystack.includes(keyword));
}

function normalizeAssessmentResult(result) {
    const assessorValidation = normalizeAnswer(result.assessor_validation);
    const reasonCategory = normalizeReasonCategory(result.reason_category);
    const confidence = applyConfidenceRange(result.confidence, reasonCategory);

    const normalized = {
        assessor_validation: assessorValidation,
        reason_category: reasonCategory,
        confidence,
        evidence: normalizeEvidence(result.evidence),
        gap_title: cleanText(result.gap_title),
        assessor_feedback: cleanText(result.assessor_feedback),
        gap_description: cleanText(result.gap_description),
        remediation_plan: cleanText(result.remediation_plan)
    };

    /**
     * Se il controllo è Yes o N.A., i campi di gap/remediation devono restare vuoti.
     */
    if (assessorValidation === 'Yes' || assessorValidation === 'N.A.') {
        normalized.gap_title = '';
        normalized.gap_description = '';
        normalized.remediation_plan = '';
    }

    /**
     * Se il controllo è No, evitiamo celle fondamentali vuote.
     */
    if (assessorValidation === 'No') {
        if (!normalized.gap_title) {
            normalized.gap_title = 'Security control not fully satisfied';
        }

        if (!normalized.assessor_feedback) {
            normalized.assessor_feedback = 'The vendor response and available evidence do not demonstrate that the sub-control is fully satisfied.';
        }

        if (!normalized.gap_description) {
            normalized.gap_description = 'The vendor response does not provide sufficient evidence that all essential requirements of the sub-control are satisfied.';
        }

        if (!normalized.remediation_plan) {
            normalized.remediation_plan = 'Provide the missing evidence or implement the missing control requirements, then validate remediation with updated supporting documentation.';
        }
    }

    return normalized;
}

async function inferRowTargets(structuredContent, instructionContext) {
    const structureText = typeof structuredContent === 'string'
        ? structuredContent
        : stringifyAssessmentStructure(structuredContent);

    const prompt = `
You are analyzing an Excel-based security assessment template.

Your task is to identify the logical assessment rows that must be evaluated by the assessor.

A logical assessment row is a row containing:
- a security control or sub-control;
- a vendor answer;
- a vendor comment;
- empty assessor fields to be completed.

Return ONLY a valid JSON array.

Each object must contain:
{
  "sheet": "worksheet name",
  "rowIndex": number,
  "controlId": "control identifier",
  "securityDomain": "security domain if available",
  "question": "main security question",
  "subControlId": "sub-control identifier if available",
  "subControl": "full sub-control requirement/description",
  "vendorAnswer": "Yes | No | N.A.",
  "vendorComment": "full vendor comment"
}

Extraction rules:
- Preserve the full sub-control requirement.
- Preserve the full vendor comment.
- Do not summarize technical details.
- Do not include header rows, legend rows, decorative rows or empty rows.
- Include rows even if the vendor answer appears inconsistent with the comment.
- Include rows with Vendor Answer = N.A.; the assessor will decide whether N.A. is justified.
- If the workbook contains only VAPT controls, extract all VAPT rows normally.

User instructions:
${instructionContext || 'No additional user instructions.'}

Assessment structure:
${structureText}
`;

    const raw = await generateAssessmentText(prompt);
    const parsed = safeJsonParse(raw, 'Row targets non validi.');

    if (!Array.isArray(parsed)) {
        throw new Error('Row targets non validi: il payload non è un array.');
    }

    return parsed
        .filter((row) => row?.sheet && row?.rowIndex && row?.question)
        .map((row) => ({
            ...row,
            vendorAnswer: normalizeAnswer(row.vendorAnswer),
            vendorComment: cleanText(row.vendorComment),
            subControl: cleanText(row.subControl)
        }));
}

function buildRetrievalQuery(row) {
    const isVapt = isEvidenceGatedVaptRow(row);

    if (isVapt) {
        return `
VAPT evidence retrieval for security assessment.

Find documentary evidence related to:
- Vulnerability Assessment and Penetration Testing report;
- penetration test date and testing window;
- report recency;
- assessed application, API, infrastructure and cloud scope;
- authenticated and unauthenticated testing;
- manual penetration testing and automated vulnerability assessment;
- CVSS v3.1 or later severity scoring;
- vulnerability findings, High/Critical findings and remediation status;
- retest evidence;
- risk acceptance;
- testing provider independence.

Control ID: ${row.controlId || 'N/D'}
Security domain: ${row.securityDomain || 'N/D'}
Question: ${row.question || 'N/D'}
Sub-control ID: ${row.subControlId || 'N/D'}
Sub-control requirement: ${row.subControl || 'N/D'}
Vendor answer: ${row.vendorAnswer || 'N/D'}
Vendor comment: ${row.vendorComment || 'N/D'}
`.trim();
    }

    return `
Security assessment evidence retrieval.

Control ID: ${row.controlId || 'N/D'}
Security domain: ${row.securityDomain || 'N/D'}
Question: ${row.question || 'N/D'}
Sub-control ID: ${row.subControlId || 'N/D'}
Sub-control requirement: ${row.subControl || 'N/D'}
Vendor answer: ${row.vendorAnswer || 'N/D'}
Vendor comment: ${row.vendorComment || 'N/D'}
`.trim();
}

function buildCommonAssessmentRules() {
    return `
General assessment rules:

YES:
The sub-control is satisfied for the assessed scope.
All essential requirements listed in the sub-control are implemented or sufficiently evidenced.

NO:
The sub-control is not satisfied.
Use No when:
- the control is not implemented;
- the control is only partially implemented;
- the vendor answer says Yes but the comment shows missing elements;
- the vendor answer says N.A. but the control is actually applicable;
- essential evidence required by the sub-control is missing.

N.A.:
The sub-control is genuinely outside the assessed system scope.
N.A. is not a synonym for "not implemented".

N.A. rules:
- Accept N.A. only when the control does not apply to the system architecture, business scope or technical scope.
- Do not accept N.A. because a feature is unsupported, planned for the future, too expensive or difficult to implement.
- If a control applies but the vendor does not support it, set Assessor Validation to No.
- If non-applicability is clearly justified, use reason_category = valid_na.
- If the vendor claims N.A. but the control appears applicable, use reason_category = invalid_na.

Partially covered rules:
A sub-control can contain multiple requirements.
If some essential requirements are implemented but one or more essential requirements are missing:
- set Assessor Validation to No;
- use reason_category = partial_coverage;
- clearly state what is in place and what is missing;
- open a gap only for the missing part;
- do not describe the entire control as absent if part of it is implemented.

Missing evidence rules:
Use reason_category = missing_evidence only when:
- the sub-control explicitly requires a specific element;
- the vendor comment and retrieved context do not address that element;
- the missing element is essential to decide compliance.

Do not systematically open missing-evidence gaps for details that are not required by the sub-control.

Reason category:
Choose exactly one:
- fully_supported: all essential requirements are explicitly satisfied.
- explicit_gap: the vendor or retrieved evidence explicitly states that a required measure is not implemented.
- partial_coverage: some essential requirements are implemented, but others are missing.
- missing_evidence: the issue is mainly lack of evidence for an essential requirement.
- valid_na: the control is genuinely outside scope.
- invalid_na: the vendor claims N.A. but the control is applicable.
- ambiguous: the comment or retrieved evidence is vague, contradictory or too weak to assess confidently.

Confidence score:
Confidence is the certainty of your assessment, not the security maturity of the control.

Use these confidence rules:
- fully_supported: 4 or 5.
- explicit_gap: 4 or 5.
- partial_coverage: 3 or 4.
- missing_evidence: 2 or 3.
- valid_na: 4 or 5.
- invalid_na: 4 or 5 when applicability is clear.
- ambiguous: 1 or 2.

Never assign confidence 5 when the decision mainly depends on absence of evidence.
Never assign confidence 5 for partial coverage.
A clear No can still have high confidence if the vendor or retrieved evidence explicitly confirms the gap.

Evidence rules:
Evidence must be short, reasoned and useful.
Do not copy-paste the full vendor comment.
Do not summarize everything.
Write maximum 20-25 words.
Evidence is a decision basis, not a full explanation.
Use one of these styles:
- "Implemented: ..."
- "Partial: ..."
- "Missing evidence: ..."
- "Explicit gap: ..."
- "Valid N.A.: ..."
- "Invalid N.A.: ..."
`;
}

function buildVaptEvidenceGatedRules() {
    return `
VAPT evidence-gated rules:

This row is related to VAPT, penetration testing or vulnerability assessment.

For VAPT-related controls, vendor declarations alone are not enough when the sub-control requires a report, date, scope, methodology, CVSS scoring, remediation status or retest evidence.

You must validate the vendor answer against the retrieved documentary context.

A VAPT row can be assessed as Yes only when:
- the vendor comment and/or retrieved context contains qualifying evidence;
- the evidence satisfies the essential constraints explicitly listed in the sub-control.

Do not accept generic claims such as:
- "We perform VAPT regularly";
- "Testing is done periodically";
- "No critical vulnerabilities were found";
- "Security testing is handled by our team";
- "The report is available on request";
unless the required evidence is actually present in the retrieved context.

Typical VAPT evidence requirements:
- report date or testing window;
- report recency, for example last quarter or last 12 months depending on the sub-control;
- application/API/infrastructure/cloud scope;
- authenticated and unauthenticated testing when required;
- manual penetration testing and automated vulnerability assessment when required;
- CVSS v3.1 or later score/vector when required;
- finding details: severity, affected asset, description, impact and remediation recommendation;
- High/Critical remediation status;
- retest evidence for remediated High/Critical findings;
- formal risk acceptance for accepted findings;
- provider independence when required.

VAPT-specific validation examples:

Example 1:
Sub-control requires VAPT report from the last quarter.
Vendor says "we perform VAPT regularly" but retrieved context has no report date.
Assessment:
- assessor_validation = "No"
- reason_category = "missing_evidence"
- evidence = "Missing evidence: VAPT report date/testing window."

Example 2:
Sub-control requires CVSS v3.1.
Retrieved context uses only Critical/High/Medium/Low without CVSS score/vector.
Assessment:
- assessor_validation = "No"
- reason_category = "missing_evidence" or "partial_coverage"
- evidence = "Missing evidence: CVSS v3.1 score/vector."

Example 3:
Sub-control requires full application and API scope.
Retrieved context covers only the public website.
Assessment:
- assessor_validation = "No"
- reason_category = "partial_coverage"
- evidence = "Partial: public website tested; APIs/customer portal excluded."

Example 4:
Sub-control requires remediation/retest of High/Critical findings.
Retrieved context says a Critical finding remains open.
Assessment:
- assessor_validation = "No"
- reason_category = "explicit_gap"
- evidence = "Explicit gap: Critical finding remains open."

Example 5:
Sub-control requires VAPT but the system has no public application, no API, no customer-facing interface and no externally reachable attack surface.
Assessment:
- assessor_validation = "N.A."
- reason_category = "valid_na"

Important:
If the retrieved context contradicts the vendor comment, trust the retrieved evidence over the vendor claim.
If no relevant VAPT evidence is retrieved, do not validate evidence-gated VAPT controls as Yes unless the sub-control can be satisfied by the vendor comment alone.
`;
}

function buildAssessmentPrompt(row, sourceContext, instructionContext) {
    const isVapt = isEvidenceGatedVaptRow(row);

    const vaptRules = isVapt
        ? buildVaptEvidenceGatedRules()
        : '';

    return `
You are a senior cybersecurity assessor.

You must validate one security assessment row.

Important:
- Evaluate ONLY the current row.
- Do not rely on sibling rows or other sub-controls to compensate for missing requirements in this row.
- Do not blindly trust the vendor answer.
- Use the vendor comment and retrieved context to determine whether the sub-control is satisfied.
- If the row is VAPT-related, apply the evidence-gated VAPT rules.

The vendor provides:
- Vendor Answer: Yes / No / N.A.
- Vendor Comment: explanation of the answer.

The vendor answer may be correct, incomplete, misleading or inconsistent with the vendor comment.

You must produce:
- Assessor Validation
- Reason Category
- Confidence Score
- Key Evidence / Missing Evidence
- Gap Title
- Assessor Feedback
- Gap Description
- Remediation Plan

${buildCommonAssessmentRules()}

${vaptRules}

Output field rules:

If assessor_validation = "Yes":
- gap_title must be "".
- gap_description must be "".
- remediation_plan must be "".
- assessor_feedback must explain why the control is satisfied.

If assessor_validation = "N.A.":
- gap_title must be "".
- gap_description must be "".
- remediation_plan must be "".
- assessor_feedback must explain why the control is outside scope.

If assessor_validation = "No":
- gap_title must be concise and specific.
- assessor_feedback must explain what is implemented/evidenced and what is missing.
- gap_description must describe the exact gap against the sub-control requirements.
- remediation_plan must define concrete actions to become compliant.

Return ONLY valid JSON with this exact shape:
{
  "assessor_validation": "Yes | No | N.A.",
  "reason_category": "fully_supported | explicit_gap | partial_coverage | missing_evidence | valid_na | invalid_na | ambiguous",
  "confidence": "<integer 1-5>",
  "evidence": "Short reasoned evidence, max 20-25 words.",
  "gap_title": "",
  "assessor_feedback": "",
  "gap_description": "",
  "remediation_plan": ""
}

Assessment row:
${JSON.stringify(row, null, 2)}

User instructions:
${instructionContext || 'No additional user instructions.'}

Retrieved context:
${sourceContext || 'No retrieved context available.'}
`;
}

async function buildRowAssessment(idChat, row, instructionContext, selectedSourceIds) {
    const retrievalQuery = buildRetrievalQuery(row);
    const queryVector = await generateEmbedding(retrievalQuery);
    const contextDocs = await searchContext(queryVector, idChat, selectedSourceIds);

    const sourceContext = contextDocs.length > 0
        ? contextDocs.join('\n\n---\n\n')
        : 'No documentary context retrieved. Evaluate only the vendor answer, vendor comment and sub-control requirement.';

    const prompt = buildAssessmentPrompt(row, sourceContext, instructionContext);

    const raw = await generateAssessmentText(prompt);
    const parsed = safeJsonParse(raw, 'Risultato assessment non valido.');

    return normalizeAssessmentResult(parsed);
}

function mapRowToCells(row, result) {
    return [
        { sheet: row.sheet, address: `H${row.rowIndex}`, value: result.assessor_validation },
        { sheet: row.sheet, address: `I${row.rowIndex}`, value: result.confidence },
        { sheet: row.sheet, address: `J${row.rowIndex}`, value: result.evidence },
        { sheet: row.sheet, address: `K${row.rowIndex}`, value: result.gap_title },
        { sheet: row.sheet, address: `L${row.rowIndex}`, value: result.assessor_feedback },
        { sheet: row.sheet, address: `M${row.rowIndex}`, value: result.gap_description },
        { sheet: row.sheet, address: `N${row.rowIndex}`, value: result.remediation_plan }

        /**
         * Se vuoi salvare anche reason_category per debug,
         * aggiungi una colonna O nel workbook e scommenta:
         *
         * { sheet: row.sheet, address: `O${row.rowIndex}`, value: result.reason_category }
         */
    ];
}

export async function generateAssessmentFromTemplate(idChat, selectedSourceIds = []) {
    const template = getAssessmentTemplateByChatId(idChat);
    if (!template) throw new Error('Nessun assessment caricato.');

    const structuredContent = readAssessmentStructure(template.FilePath);
    const instructionContext = buildAssessmentInstructionContext(idChat, selectedSourceIds);

    const rows = await inferRowTargets(structuredContent, instructionContext);

    if (rows.length === 0) {
        throw new Error('Nessuna riga identificata.');
    }

    const answers = [];

    for (const row of rows) {
        const result = await buildRowAssessment(
            idChat,
            row,
            instructionContext,
            selectedSourceIds
        );

        const mapped = mapRowToCells(row, result);
        answers.push(...mapped);
    }

    const ext = path.extname(template.Nome);
    const baseName = path.basename(template.Nome, ext);
    const outputName = `${baseName}_compiled${ext}`;
    const outputPath = buildGeneratedPath(idChat, outputName);

    applyAssessmentAnswers(template.FilePath, outputPath, answers);

    return createGeneratedAssessment(
        idChat,
        template.IDAssessmentTemplate,
        path.basename(outputPath),
        template.Tipo,
        outputPath,
        {
            selectedSourceIds,
            rowsProcessed: rows.length
        }
    );
}