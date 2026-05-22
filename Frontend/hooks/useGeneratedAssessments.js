import { useEffect, useState } from 'react';

export function useGeneratedAssessments(activeChatId) {
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchItems = async () => {
        if (!activeChatId) {
            setItems([]);
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`/api/assessment/generated/${activeChatId}`);
            const json = await response.json();
            if (response.ok && json.success) {
                setItems(json.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, [activeChatId]);

    const generateAssessment = async (selectedSourceIds) => {
        if (!activeChatId) return;

        setIsLoading(true);
        try {
            const response = await fetch(`/api/assessment/generated/${activeChatId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ selectedSourceIds })
            });
            const json = await response.json();
            if (!response.ok || !json.success) {
                throw new Error(json.error || 'Errore generazione assessment');
            }

            setItems((prev) => [json.data, ...prev]);
        } catch (error) {
            console.error(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const deleteAssessment = async (idAssessment) => {
        try {
            const response = await fetch(`/api/assessment/generated/file/${idAssessment}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                setItems((prev) => prev.filter((item) => item.IDAssessment !== idAssessment));
            }
        } catch (error) {
            console.error(error);
        }
    };

    return {
        items,
        isLoading,
        fetchItems,
        generateAssessment,
        deleteAssessment
    };
}
