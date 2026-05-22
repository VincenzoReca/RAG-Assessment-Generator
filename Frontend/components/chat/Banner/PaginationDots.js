'use client'

export default function PaginationDots({ currentPage, totalPages, setPage }) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
      {Array.from({ length: totalPages }).map((_, index) => (
        <button
          key={index}
          onClick={() => setPage(index)}
          className={`w-2 h-2 rounded-full transition-all outline-none ${
            currentPage === index ? 'bg-zinc-200 scale-125' : 'bg-zinc-700 hover:bg-zinc-500'
          }`}
          aria-label={`Vai alla pagina ${index + 1}`}
        />
      ))}
    </div>
  )
}