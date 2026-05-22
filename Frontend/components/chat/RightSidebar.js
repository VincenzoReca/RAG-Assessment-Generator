'use client'
import { useRightSidebar } from '../../hooks/useRightSidebar'

export default function RightSidebar({ activeChatId, selectedSourceIds }) {
  const {
    isCollapsed,
    toggleCollapsed,
    items,
    isLoading,
    template,
    deleteAssessment,
    handleGenerate
  } = useRightSidebar(activeChatId, selectedSourceIds)

  return (
    <aside className={`h-full border-l border-zinc-800 bg-zinc-950/80 backdrop-blur-sm flex-shrink-0 z-20 transition-all duration-300 ease-in-out flex flex-col ${isCollapsed ? 'w-16' : 'w-80'}`}>
      <div className={`flex items-center p-4 border-b border-zinc-800/50 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        <button onClick={toggleCollapsed} className="w-8 h-8 flex items-center justify-center hover:bg-zinc-800 rounded-full transition-colors text-zinc-400">
          <svg className={`w-5 h-5 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
        {!isCollapsed && <span className="text-sm font-semibold text-zinc-100 flex-1 ml-3 whitespace-nowrap">Assessment generati</span>}
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto overflow-x-hidden">
        {!isCollapsed && (
          <>
            <div className="mb-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
              <p className="text-xs uppercase tracking-wide text-zinc-500 mb-2">Template attivo</p>
              <p className="text-sm text-zinc-300 truncate">{template?.Nome || 'Nessun assessment caricato'}</p>
            </div>

            {items.length === 0 ? (
              <p className="text-sm text-zinc-500">Nessun file generato al momento.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {items.map((item) => (
                  <div key={item.IDAssessment} className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
                    <p className="text-sm text-zinc-200 truncate">{item.Nome}</p>
                    <p className="text-[11px] text-zinc-500 mt-1">{item.DataCaricamento}</p>

                    <div className="mt-3 flex items-center gap-2">
                      <a
                        href={`/api/assessment/generated/file/${item.IDAssessment}`}
                        className="flex-1 rounded-lg border border-zinc-700 px-3 py-2 text-center text-xs text-zinc-300 hover:bg-zinc-800 transition-colors"
                      >
                        Download
                      </a>
                      <button
                        onClick={() => deleteAssessment(item.IDAssessment)}
                        className="rounded-lg border border-red-950 bg-red-950/20 px-3 py-2 text-xs text-red-400 hover:bg-red-950/40 transition-colors"
                      >
                        Elimina
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {!isCollapsed && (
        <div className="p-4 border-t border-zinc-800/50">
          <button
            onClick={handleGenerate}
            disabled={!activeChatId || !template || isLoading}
            className="w-full rounded-xl bg-zinc-100 px-4 py-3 text-sm font-semibold text-zinc-900 transition-colors hover:bg-white disabled:opacity-50"
          >
            {isLoading ? 'Generazione in corso...' : 'Genera Assessment'}
          </button>
        </div>
      )}
    </aside>
  )
}
