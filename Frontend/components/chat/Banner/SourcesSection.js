'use client'
import VerticalViewToggle from './VerticalViewToggle'

export default function SourcesSection({
  isDragging,
  handleDragEnter,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  fileInputRef,
  handleFileSelect,
  triggerFileInput,
  files = [],
  removeFile,
  view,
  setView,
  sources,
  selectedIds,
  onToggleSource,
  onDeleteSource
}) {
  
  const fileSources = sources?.filter((source) => source.Tipo !== 'nota_convertita') || []

  return (
    <div className="relative flex-1 flex h-full border-r border-zinc-800 pr-4">
      <div className="flex-1 flex flex-col items-center px-6 pt-6 pb-20 h-full overflow-hidden justify-start">
        {view === 'insert' ? (
          <div 
            className={`flex-1 flex flex-col items-center w-full max-w-md mx-auto transition-colors ${isDragging ? 'bg-zinc-800/20 rounded-2xl' : ''}`}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <span className="text-sm font-semibold text-zinc-100 mb-2 pointer-events-none">Area Caricamento Fonti</span>
            <p className="text-xs text-zinc-400 mb-5 text-center px-4 min-h-[40px] pointer-events-none">Trascina qui i tuoi documenti o clicca per caricare i file.</p>
            
            <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFileSelect} />

            <div 
              onClick={triggerFileInput}
              className={`w-full flex-1 border-2 border-dashed rounded-2xl transition-all flex flex-col items-center justify-center text-zinc-600 cursor-pointer overflow-hidden relative ${isDragging ? 'border-zinc-400 bg-zinc-800/40' : 'border-zinc-700 bg-black/30 hover:border-zinc-500 hover:bg-zinc-800/20'}`}
            >
              {files.length === 0 ? (
                <svg className="w-12 h-12 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              ) : (
                <div className="absolute inset-0 p-4 overflow-y-auto flex flex-col gap-2 z-10" onClick={(e) => e.stopPropagation()}>
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-zinc-900 border border-zinc-700 rounded-lg p-2">
                      <span className="text-sm text-zinc-300 truncate pr-4">{file.name}</span>
                      <button 
                        onClick={(e) => removeFile(index, e)}
                        className="text-zinc-500 hover:text-red-400 transition-colors outline-none flex-shrink-0"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  ))}
                  <button 
                    onClick={triggerFileInput}
                    className="mt-2 text-xs text-zinc-400 hover:text-zinc-200 py-2 border border-dashed border-zinc-700 rounded-lg outline-none transition-colors"
                  >
                    Aggiungi altri file
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center w-full max-w-md mx-auto h-full animate-in fade-in duration-200">
            <span className="text-sm font-semibold text-zinc-100 mb-2">Gestione Fonti</span>
            <p className="text-xs text-zinc-400 mb-5 text-center px-4">Seleziona le fonti attive o rimuovile.</p>
            
            <div className="w-full flex-1 border border-zinc-800 rounded-2xl bg-zinc-950/50 p-4 overflow-y-auto">
              {fileSources.length === 0 ? (
                <div className="flex items-center justify-center h-full text-zinc-600 text-sm">Nessuna fonte caricata.</div>
              ) : (
                <div className="flex flex-col gap-2">
                  {fileSources.map(fonte => (
                    <div key={fonte.IDFonte} className="flex items-center justify-between bg-zinc-900 border border-zinc-700 rounded-lg p-3">
                      
                      <div className="flex items-center gap-3 overflow-hidden cursor-pointer flex-1" onClick={() => onToggleSource(fonte.IDFonte)}>
                        <input 
                          type="checkbox" 
                          checked={selectedIds?.has(fonte.IDFonte) || false}
                          onChange={() => {}} 
                          className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-zinc-300 focus:ring-0 focus:ring-offset-0 cursor-pointer" 
                        />
                        <span className="text-sm text-zinc-300 truncate">{fonte.Nome}</span>
                      </div>

                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          onDeleteSource(fonte.IDFonte); 
                        }}
                        className="text-zinc-500 hover:text-red-400 transition-colors outline-none ml-2 flex-shrink-0"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>

                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      <div className="absolute right-3 top-6">
        <VerticalViewToggle currentView={view} setView={setView} />
      </div>
    </div>
  )
}
