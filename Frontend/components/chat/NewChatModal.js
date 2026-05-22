'use client'
import { useNewChatModal } from '../../hooks/useNewChatModal'

export default function NewChatModal({ isOpen, onClose, onConfirm, existingCompanies }) {
  const {
    inputValue,
    handleInputChange,
    handleSubmit,
    handleSelectExisting
  } = useNewChatModal(isOpen, onConfirm)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md p-6 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl">
        <h3 className="text-lg font-semibold text-zinc-100 mb-4">Aggiungi Nuova Chat</h3>
        
        <form onSubmit={handleSubmit} className="mb-6">
          <label className="block text-sm text-zinc-400 mb-2">Inserisci il nome dell'azienda di riferimento</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              placeholder="Es. Serlab..."
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-zinc-200 focus:outline-none focus:border-zinc-600"
            />
            <button 
              type="submit"
              disabled={!inputValue.trim()}
              className="px-4 py-2 bg-zinc-100 text-zinc-900 rounded-lg font-medium disabled:opacity-50 transition-opacity"
            >
              Crea
            </button>
          </div>
        </form>

        {existingCompanies.length > 0 && (
          <div>
            <span className="block text-sm text-zinc-400 mb-2">Oppure seleziona un'azienda esistente</span>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-2">
              {existingCompanies.map((company, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectExisting(company)}
                  className="w-full text-left px-4 py-3 bg-zinc-950/50 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-lg transition-colors text-zinc-300 text-sm flex items-center justify-between"
                >
                  {company}
                  <svg className="w-4 h-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        )}

        <button 
          onClick={onClose}
          className="mt-6 w-full py-2 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors text-sm"
        >
          Annulla
        </button>
      </div>
    </div>
  )
}
