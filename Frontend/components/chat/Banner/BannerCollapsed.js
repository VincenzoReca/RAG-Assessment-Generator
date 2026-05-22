'use client'
import CollapsedBannerSection from './CollapsedBannerSection'

export default function BannerCollapsed({ 
  assessmentLabel,
  isDragging, 
  handleCollapsedDragEnter, 
  handleDragOver, 
  handleDragLeave, 
  handleDrop, 
  expand, 
  triggerFileInput,
  onAssessmentClick
}) {
  return (
    <div className="absolute inset-0 flex items-center justify-between px-4">
      <CollapsedBannerSection
        label={assessmentLabel}
        onClick={onAssessmentClick}
        className="rounded-bl-2xl hover:bg-zinc-800/30"
      />

      <div className="w-px h-6 bg-zinc-700 mx-2 pointer-events-none"></div>

      <div 
        className={`flex-1 h-full rounded-none transition-colors ${isDragging ? 'bg-zinc-800/50' : ''}`}
        onDragEnter={handleCollapsedDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CollapsedBannerSection
          label="Trascina fonti qui o clicca"
          onClick={() => { expand(); setTimeout(triggerFileInput, 300) }}
          className={!isDragging ? 'hover:bg-zinc-800/30' : ''}
        />
      </div>

      <div className="w-px h-6 bg-zinc-700 mx-2 pointer-events-none"></div>

      <CollapsedBannerSection
        label="Scrivi una nota per l'LLM..."
        onClick={expand}
        className="rounded-br-2xl hover:bg-zinc-800/30"
      />
    </div>
  )
}
