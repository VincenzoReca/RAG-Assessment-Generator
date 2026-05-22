'use client'

export default function ManagementView({ files, removeFile }) {
  return (
    <div className="flex flex-1 w-full h-full animate-in fade-in duration-300">
      <div className="flex-1 flex flex-col items-center p-6 border-r border-zinc-800">
        <span className="text-sm font-semibold text-zinc-100 mb-2">Gestione Fonti Caricate</span>
        <p className="text-xs text-zinc-400 mb-5 text-center px-4">Seleziona le fonti attive per la prossima query o rimuovile dal contesto.</p>
        
        <div className="w-full flex-1 border border-zinc-800 rounded-2xl bg-zinc-950/50 p-4 overflow-y-auto">
          {files.length === 0 ? (
            <div className="flex items-center justify-center h-full text-zinc-600 text-sm">Nessuna fonte caricata.</div>
          ) : (
            <div className="flex flex-col gap-2">
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between bg-zinc-900 border border-zinc-700 rounded-lg p-3">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-zinc-300 focus:ring-0 focus:ring-offset-0" />
                    <span className="text-sm text-zinc-300 truncate">{file.name}</span>
                  </div>
                  <button onClick={(e) => removeFile(index, e)} className="text-zinc-500 hover:text-red-400 transition-colors outline-none ml-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="flex-1 flex flex-col items-center p-6">
        <span className="text-sm font-semibold text-zinc-100 mb-2">Gestione Note</span>
        <p className="text-xs text-zinc-400 mb-5 text-center px-4">Seleziona le note attive o rimuovile dal contesto corrente.</p>
        
        <div className="w-full flex-1 border border-zinc-800 rounded-2xl bg-zinc-950/50 p-4 flex items-center justify-center">
            <span className="text-zinc-600 text-sm">Funzionalità in sviluppo</span>
        </div>
      </div>
    </div>
  )
}