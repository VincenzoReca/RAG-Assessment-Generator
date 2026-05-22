'use client'

export default function InsertionView({ 
  isDragging, 
  handleDragEnter, 
  handleDragOver, 
  handleDragLeave, 
  handleDrop, 
  fileInputRef, 
  handleFileSelect, 
  triggerFileInput 
}) {
  return (
    <div className="flex flex-1 w-full h-full animate-in fade-in duration-300">
      <div 
        className={`flex-1 flex flex-col items-center p-6 border-r border-zinc-800 transition-colors ${isDragging ? 'bg-zinc-800/20' : ''}`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <span className="text-sm font-semibold text-zinc-100 mb-2 pointer-events-none">Area Caricamento Fonti</span>
        <p className="text-xs text-zinc-400 mb-5 text-center px-4 pointer-events-none">Trascina qui i tuoi documenti o clicca per caricare i file da analizzare.</p>
        
        <input 
          type="file" 
          multiple 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileSelect}
        />

        <div 
          onClick={triggerFileInput}
          className={`w-full flex-1 border-2 border-dashed rounded-2xl transition-all flex flex-col items-center justify-center text-zinc-600 cursor-pointer overflow-hidden relative ${isDragging ? 'border-zinc-400 bg-zinc-800/40' : 'border-zinc-700 bg-black/30 hover:border-zinc-500 hover:bg-zinc-800/20'}`}
        >
          <svg className="w-12 h-12 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
      </div>
      
      <div className="flex-1 flex flex-col items-center p-6">
        <span className="text-sm font-semibold text-zinc-100 mb-2">Editor Note Contesto LLM</span>
        <p className="text-xs text-zinc-400 mb-5 text-center px-4">Inserisci note specifiche per l'LLM, come il tono di voce o il contesto per le risposte.</p>

        <textarea 
          className="w-full flex-1 bg-zinc-950 rounded-2xl border border-zinc-800 p-4 text-zinc-300 font-mono text-sm resize-none focus:outline-none focus:border-zinc-600 transition-colors"
          placeholder="// Scrivi qui le note..."
        ></textarea>
      </div>
    </div>
  )
}