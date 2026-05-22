'use client'
import { useEffect } from 'react'
import { useTopBanner } from '../../hooks/useTopBanner'
import BannerCollapsed from './Banner/BannerCollapsed'
import AssessmentSection from './Banner/AssessmentSection'
import SourcesSection from './Banner/SourcesSection'
import NotesSection from './Banner/NotesSection'

export default function TopBanner({
  activeChatId,
  onSourcesChange,
  onRequireChat,
  shouldAutoUploadAfterChatCreation,
  onAutoUploadHandled
}) {
  const {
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
  } = useTopBanner(activeChatId, onSourcesChange, onRequireChat)

  useEffect(() => {
    if (!activeChatId || !shouldAutoUploadAfterChatCreation) return

    onAutoUploadHandled?.()
    void handleUpload()
  }, [activeChatId, shouldAutoUploadAfterChatCreation])

  return (
    <div
      ref={bannerRef}
      className={`relative flex flex-col bg-zinc-900/90 backdrop-blur-md border border-zinc-800 shadow-2xl transition-all duration-500 ease-in-out z-50 pointer-events-auto overflow-visible
        ${isExpanded ? 'h-[520px] w-[96%] max-w-6xl rounded-2xl mt-4' : 'h-14 w-full max-w-2xl rounded-b-2xl border-t-0 mt-0'}`}
    >
      <div className={`absolute inset-0 transition-opacity duration-300 ${isExpanded ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <BannerCollapsed
          assessmentLabel={pendingFile?.name || template?.Nome || 'Carica assessment'}
          isDragging={isDragging}
          handleCollapsedDragEnter={handleCollapsedDragEnter}
          handleDragOver={handleDragOver}
          handleDragLeave={handleDragLeave}
          handleDrop={handleDrop}
          expand={expand}
          triggerFileInput={triggerFileInput}
          onAssessmentClick={handleCollapsedAssessmentClick}
        />
      </div>

      <div className={`absolute inset-0 flex transition-opacity duration-300 ${isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <AssessmentSection
          template={template}
          pendingFile={pendingFile}
          isLoading={isAssessmentLoading}
          inputRef={assessmentInputRef}
          onFileSelect={handleAssessmentFileSelect}
          onDeleteTemplate={handleDeleteAssessment}
        />
        <SourcesSection
          isDragging={isDragging}
          handleDragEnter={handleDragEnter}
          handleDragOver={handleDragOver}
          handleDragLeave={handleDragLeave}
          handleDrop={handleDrop}
          fileInputRef={fileInputRef}
          handleFileSelect={handleFileSelect}
          triggerFileInput={triggerFileInput}
          files={files}
          removeFile={removeFile}
          view={sourcesView}
          setView={setSourcesView}
          sources={sources}
          selectedIds={selectedIds}
          onToggleSource={handleToggleSource}
          onDeleteSource={handleDeleteSource}
        />
        <NotesSection
          view={notesView}
          setView={setNotesView}
          noteText={noteText}
          setNoteText={setNoteText}
          notes={notes}
          selectedIds={selectedIds}
          onToggleSource={handleToggleSource}
          onDeleteSource={handleDeleteSource}
        />

        <div className="absolute bottom-5 right-6 z-20">
          <button
            onClick={handleUpload}
            disabled={isUploading || isAssessmentLoading || (files.length === 0 && !noteText.trim() && !pendingFile)}
            className="bg-zinc-100 hover:bg-white text-zinc-900 px-6 py-2 rounded-full font-semibold text-xs transition-all shadow-lg shadow-black/20 outline-none flex items-center gap-2 disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            {isUploading ? 'Caricamento in corso...' : 'Carica nel Contesto'}
          </button>
        </div>
      </div>

      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10 translate-y-1/2">
        <button onClick={toggle} className="flex items-center justify-center bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 rounded-full w-8 h-8 transition-transform shadow-lg outline-none">
          <svg className={`w-4 h-4 text-zinc-400 transition-transform duration-500 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
