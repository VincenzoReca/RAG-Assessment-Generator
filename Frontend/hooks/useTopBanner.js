import { useEffect, useRef, useState } from 'react'
import { useBannerState } from './UseBannerState'
import { useFileUploader } from './UseFileUploader'
import { useAssessmentTemplate } from './useAssessmentTemplate'
import { useClickOutside } from './UseClickOutside'

export function useTopBanner(activeChatId, onSourcesChange, onRequireChat) {
  const { isExpanded, toggle, expand, collapse } = useBannerState()
  const bannerRef = useRef(null)
  const assessmentInputRef = useRef(null)

  const [sourcesView, setSourcesView] = useState('insert')
  const [notesView, setNotesView] = useState('insert')

  const [sources, setSources] = useState([])
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [isUploading, setIsUploading] = useState(false)
  const [noteText, setNoteText] = useState('')

  const {
    template,
    pendingFile,
    setPendingFile,
    isLoading: isAssessmentLoading,
    uploadTemplate,
    deleteTemplate
  } = useAssessmentTemplate(activeChatId)

  const {
    isDragging,
    files,
    fileInputRef,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    handleDrop,
    handleFileSelect,
    removeFile,
    triggerFileInput
  } = useFileUploader(expand)

  const notes = sources.filter((source) => source.Tipo === 'nota_convertita')

  const fetchSources = async () => {
    try {
      const res = await fetch(`/api/fonti/${activeChatId}`)
      const json = await res.json()
      if (json.success) {
        setSources(json.data)
        const allIds = new Set(json.data.map((source) => source.IDFonte))
        setSelectedIds(allIds)
        if (onSourcesChange) onSourcesChange(Array.from(allIds))
      }
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    if (activeChatId) {
      fetchSources()
    } else {
      setSources([])
      setSelectedIds(new Set())
      if (onSourcesChange) onSourcesChange([])
    }
  }, [activeChatId])

  const handleAssessmentFileSelect = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      setPendingFile(file)
    }
    event.target.value = ''
  }

  const handleToggleSource = (idFonte) => {
    const newSelected = new Set(selectedIds)
    if (newSelected.has(idFonte)) {
      newSelected.delete(idFonte)
    } else {
      newSelected.add(idFonte)
    }
    setSelectedIds(newSelected)
    if (onSourcesChange) onSourcesChange(Array.from(newSelected))
  }

  const handleDeleteSource = async (idFonte) => {
    if (!activeChatId) return
    try {
      await fetch(`/api/fonti/${activeChatId}?idFonte=${idFonte}`, { method: 'DELETE' })
      await fetchSources()
    } catch (error) {
      console.error(error)
    }
  }

  const handleCollapsedDragEnter = (event) => {
    handleDragEnter(event)
    expand()
  }

  const handleCollapsedAssessmentClick = () => {
    expand()
    setTimeout(() => assessmentInputRef.current?.click(), 300)
  }

  useClickOutside(bannerRef, () => {
    if (isExpanded) {
      collapse()
    }
  })

  useEffect(() => {
    if (!isExpanded) {
      setSourcesView('insert')
      setNotesView('insert')
    }
  }, [isExpanded])

  const handleUpload = async () => {
    if (!activeChatId) {
      onRequireChat?.()
      return
    }

    if (files.length === 0 && !noteText.trim() && !pendingFile) return

    setIsUploading(true)

    try {
      if (noteText.trim()) {
        const formData = new FormData()
        formData.append('tipo', 'testo')
        formData.append('contenuto', noteText)
        formData.append('titolo', `Nota del ${new Date().toLocaleTimeString()}`)
        await fetch(`/api/fonti/${activeChatId}`, { method: 'POST', body: formData })
        setNoteText('')
      }

      for (const file of files) {
        const formData = new FormData()
        formData.append('tipo', 'file')
        formData.append('file', file)
        await fetch(`/api/fonti/${activeChatId}`, { method: 'POST', body: formData })
      }

      if (pendingFile) {
        await uploadTemplate()
      }

      await fetchSources()

      for (let index = files.length - 1; index >= 0; index--) {
        removeFile(index)
      }
    } catch (error) {
      console.error(error)
      alert(error.message || 'Errore caricamento nel contesto')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDeleteAssessment = async () => {
    if (pendingFile) {
      setPendingFile(null)
      return
    }

    await deleteTemplate()
  }

  return {
    bannerRef,
    assessmentInputRef,
    isExpanded,
    toggle,
    expand,
    sourcesView,
    setSourcesView,
    notesView,
    setNotesView,
    selectedIds,
    isUploading,
    noteText,
    setNoteText,
    template,
    pendingFile,
    isAssessmentLoading,
    isDragging,
    files,
    fileInputRef,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    handleDrop,
    handleFileSelect,
    removeFile,
    triggerFileInput,
    notes,
    sources,
    handleAssessmentFileSelect,
    handleToggleSource,
    handleDeleteSource,
    handleCollapsedDragEnter,
    handleCollapsedAssessmentClick,
    handleUpload,
    handleDeleteAssessment
  }
}
