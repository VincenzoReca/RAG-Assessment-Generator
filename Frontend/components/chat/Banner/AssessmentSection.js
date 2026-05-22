'use client'

export default function AssessmentSection({
  template,
  pendingFile,
  isLoading,
  inputRef,
  onFileSelect,
  onDeleteTemplate
}) {
  const displayedName = pendingFile?.name || template?.Nome || null

  return (
    <div className="w-64 flex-shrink-0 border-r border-zinc-800/80 px-4">
      <div className="h-full flex items-center justify-center">
        <div className="w-full max-w-[220px] min-h-[240px] rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 flex flex-col justify-center items-center text-center">
          <span className="text-sm font-semibold text-zinc-100 mb-2">Assessment</span>
          <p className="text-xs text-zinc-400 mb-4">
            Carica un template `.csv`, `.xlsx` o `.xlsm`.
          </p>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx,.xlsm"
            className="hidden"
            onChange={onFileSelect}
          />

          <button
            onClick={() => inputRef.current?.click()}
            className="w-full rounded-xl border border-dashed border-zinc-700 bg-black/20 px-4 py-5 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200 transition-colors outline-none"
          >
            {displayedName ? (
              <span className="block text-sm truncate">{displayedName}</span>
            ) : (
              <span className="block text-sm">Seleziona assessment</span>
            )}
          </button>

          {template && !pendingFile && (
            <span className="mt-3 text-[11px] text-zinc-500">Template attivo caricato</span>
          )}

          {pendingFile && (
            <span className="mt-3 text-[11px] text-zinc-500">Pronto per il caricamento</span>
          )}

          <button
            onClick={onDeleteTemplate}
            disabled={!template && !pendingFile}
            className="mt-4 text-xs text-red-400 disabled:text-zinc-700 hover:text-red-300 transition-colors outline-none"
          >
            {isLoading ? 'Attendere...' : 'Rimuovi assessment'}
          </button>
        </div>
      </div>
    </div>
  )
}
