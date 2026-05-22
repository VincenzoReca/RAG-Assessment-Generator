'use client'
import ChatMessage from './ChatMessage'

export default function ChatArea({ messages, isLoading, messagesEndRef, onSuggestionClick }) {
  const suggestions = [
    "Sintetizza i punti chiave del documento caricato.",
    "Estrai tutte le scadenze e le date importanti.",
    "Quali sono i rischi menzionati nel contratto?",
    "Genera un riassunto esecutivo per il management."
  ]

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center w-full px-4 h-full pt-16">
        <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center mb-6 border border-zinc-700 shadow-xl">
          <svg className="w-6 h-6 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-zinc-100 mb-2">Come posso aiutarti?</h2>
        <p className="text-zinc-500 mb-10 text-sm">Carica dei file nel banner superiore e seleziona un'opzione o scrivi un prompt.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
          {suggestions.map((text, idx) => (
            <button
              key={idx}
              onClick={() => onSuggestionClick(text)}
              className="text-left p-4 bg-zinc-900/50 hover:bg-zinc-800/80 border border-zinc-800/80 hover:border-zinc-700 rounded-xl transition-all text-sm text-zinc-400 hover:text-zinc-200 outline-none"
            >
              {text}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 w-full overflow-y-auto px-4 py-6 md:px-8 flex flex-col items-center">
      <div className="w-full max-w-3xl flex flex-col">
        <div className="w-full h-10 flex-shrink-0" />
        
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        
        {isLoading && (
          <div className="flex w-full mb-6 justify-start">
            <div className="flex max-w-[80%] flex-row gap-4">
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0 mt-1 border border-zinc-700">
                <svg className="w-4 h-4 text-zinc-500 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
                </svg>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-4 w-full flex-shrink-0" />
      </div>
    </div>
  )
}