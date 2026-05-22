'use client'

export default function CollapsedBannerSection({
  label,
  onClick,
  className = '',
  isInteractive = true
}) {
  return (
    <div
      className={`flex-1 flex items-center justify-center h-full transition-colors ${isInteractive ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      <span className="text-sm font-medium text-zinc-400 pointer-events-none truncate px-3">
        {label}
      </span>
    </div>
  )
}
