'use client'
import { useMessageInput } from '../../hooks/UseMessageInput'

export default function MessageInput({ onSendMessage }) {
  const {
    message,
    textareaRef,
    handleChange,
    handleSend,
    handleKeyDown
  } = useMessageInput(onSendMessage)

  return (
    <div className="w-full max-w-3xl mx-auto p-4">
      <div className="relative flex items-end w-full p-2 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-3xl focus-within:border-zinc-600 focus-within:bg-zinc-900 transition-colors shadow-lg">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Scrivi un messaggio all'LLM..."
          className="w-full max-h-[200px] p-3 pr-14 bg-transparent text-zinc-200 placeholder-zinc-500 resize-none outline-none overflow-y-auto min-h-[44px] text-sm font-sans"
          rows={1}
        />
        
        <button
          onClick={handleSend}
          disabled={!message.trim()}
          className="absolute right-3 bottom-3 p-2 bg-zinc-100 hover:bg-white text-zinc-900 rounded-full transition-all disabled:opacity-30 disabled:hover:bg-zinc-100 outline-none"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      <p className="text-center text-[10px] text-zinc-600 mt-3 font-medium">
        L'LLM può commettere errori. Verifica sempre le informazioni importanti.
      </p>
    </div>
  )
}