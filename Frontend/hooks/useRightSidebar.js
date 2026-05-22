import { useState } from 'react'
import { useGeneratedAssessments } from './useGeneratedAssessments'
import { useAssessmentTemplate } from './useAssessmentTemplate'

export function useRightSidebar(activeChatId, selectedSourceIds) {
  const [isCollapsed, setIsCollapsed] = useState(true)
  const { items, isLoading, generateAssessment, deleteAssessment } = useGeneratedAssessments(activeChatId)
  const { template } = useAssessmentTemplate(activeChatId)

  const toggleCollapsed = () => {
    setIsCollapsed((prev) => !prev)
  }

  const handleGenerate = async () => {
    try {
      await generateAssessment(selectedSourceIds)
    } catch (error) {
      alert(error.message)
    }
  }

  return {
    isCollapsed,
    toggleCollapsed,
    items,
    isLoading,
    template,
    deleteAssessment,
    handleGenerate
  }
}
