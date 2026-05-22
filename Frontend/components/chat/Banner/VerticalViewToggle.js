'use client'

export default function VerticalViewToggle({ currentView, setView }) {
  return (
    <div className="flex flex-col gap-1 p-1 bg-zinc-950/90 rounded-full border border-zinc-800 shadow-md z-20">
      <button
        onClick={() => setView('insert')}
        className={`w-6 h-6 flex items-center justify-center rounded-full transition-all outline-none ${currentView === 'insert' ? 'bg-zinc-700 text-zinc-100 shadow-inner' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'}`}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v14m7-7H5" />
        </svg>
      </button>
      <button
        onClick={() => setView('manage')}
        className={`w-6 h-6 flex items-center justify-center rounded-full transition-all outline-none ${currentView === 'manage' ? 'bg-zinc-700 text-zinc-100 shadow-inner' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'}`}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </div>
  )
}