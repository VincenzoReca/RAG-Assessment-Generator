'use client'
import VerticalViewToggle from './VerticalViewToggle'

export default function NotesSection({
  view,
  setView,
  noteText,
  setNoteText,
  notes = [],
  selectedIds,
  onToggleSource,
  onDeleteSource
}) {
  return (
    <div className="relative flex-1 flex h-full pl-4">
      <div className="absolute left-3 top-6">
        <VerticalViewToggle currentView={view} setView={setView} />
      </div>

      <div className="flex-1 flex flex-col items-center px-6 pt-6 pb-20 h-full overflow-hidden justify-start">
        {view === 'insert' ? (
          <div className="flex-1 flex flex-col items-center w-full max-w-md mx-auto animate-in fade-in duration-200">            
            <span className="text-sm font-semibold text-zinc-100 mb-2">Editor Note Contesto</span>
            <p className="text-xs text-zinc-400 mb-5 text-center px-4 min-h-[40px]">Inserisci note specifiche per l'LLM.</p>

            <textarea 
              value={noteText}
              onChange={(event) => setNoteText(event.target.value)}
              className="w-full flex-1 bg-zinc-950 rounded-2xl border border-zinc-800 p-5 text-zinc-300 font-mono text-sm resize-none focus:outline-none focus:border-zinc-600 transition-colors shadow-inner"
              placeholder="// Scrivi qui le note..."
            ></textarea>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center w-full max-w-md mx-auto h-full animate-in fade-in duration-200">
            <span className="text-sm font-semibold text-zinc-100 mb-2">Gestione Note</span>
            <p className="text-xs text-zinc-400 mb-5 text-center px-4">Seleziona le note attive o rimuovile.</p>
            
            <div className="w-full flex-1 border border-zinc-800 rounded-2xl bg-zinc-950/50 p-4 overflow-y-auto">
              {notes.length === 0 ? (
                <div className="flex items-center justify-center h-full text-zinc-600 text-sm">Nessuna nota salvata.</div>
              ) : (
                <div className="flex flex-col gap-2">
                  {notes.map((nota) => (
                    <div key={nota.IDFonte} className="flex items-center justify-between bg-zinc-900 border border-zinc-700 rounded-lg p-3">
                      <div className="flex items-center gap-3 overflow-hidden cursor-pointer flex-1" onClick={() => onToggleSource(nota.IDFonte)}>
                        <input
                          type="checkbox"
                          checked={selectedIds?.has(nota.IDFonte) || false}
                          onChange={() => {}}
                          className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-zinc-300 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                        />
                        <span className="text-sm text-zinc-300 truncate">{nota.Nome}</span>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteSource(nota.IDFonte)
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
    </div>
  )
}
