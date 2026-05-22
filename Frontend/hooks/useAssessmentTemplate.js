import { useEffect, useState } from 'react';

const ASSESSMENT_TEMPLATE_EVENT = 'assessment-template-updated';

function notifyTemplateUpdated(idChat, template) {
    if (typeof window === 'undefined') return;

    window.dispatchEvent(new CustomEvent(ASSESSMENT_TEMPLATE_EVENT, {
        detail: {
            idChat: Number(idChat),
            template: template ?? null
        }
    }));
}

export function useAssessmentTemplate(activeChatId) {
    const [template, setTemplate] = useState(null);
    const [pendingFile, setPendingFile] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const fetchTemplate = async () => {
        if (!activeChatId) {
            setTemplate(null);
            setPendingFile(null);
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`/api/assessment/template/${activeChatId}`);
            const json = await response.json();
            if (response.ok && json.success) {
                setTemplate(json.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTemplate();
    }, [activeChatId]);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleTemplateUpdated = (event) => {
            if (Number(activeChatId) !== Number(event.detail?.idChat)) return;

            setTemplate(event.detail?.template ?? null);
            setPendingFile(null);
        };

        window.addEventListener(ASSESSMENT_TEMPLATE_EVENT, handleTemplateUpdated);
        return () => {
            window.removeEventListener(ASSESSMENT_TEMPLATE_EVENT, handleTemplateUpdated);
        };
    }, [activeChatId]);

    const uploadTemplate = async () => {
        if (!activeChatId || !pendingFile) return;

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', pendingFile);

            const response = await fetch(`/api/assessment/template/${activeChatId}`, {
                method: 'POST',
                body: formData
            });
            const json = await response.json();
            if (response.ok && json.success) {
                setTemplate(json.data);
                setPendingFile(null);
                notifyTemplateUpdated(activeChatId, json.data);
            } else {
                throw new Error(json.error || 'Errore caricamento assessment');
            }
        } catch (error) {
            console.error(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const deleteTemplate = async () => {
        if (!activeChatId) return;

        setIsLoading(true);
        try {
            const response = await fetch(`/api/assessment/template/${activeChatId}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                setTemplate(null);
                setPendingFile(null);
                notifyTemplateUpdated(activeChatId, null);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return {
        template,
        pendingFile,
        setPendingFile,
        isLoading,
        fetchTemplate,
        uploadTemplate,
        deleteTemplate
    };
}
