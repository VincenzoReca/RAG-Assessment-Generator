'use client'

export default function ChatLayout({ children, leftSidebar, rightSidebar, topBanner }) {
  return (
    <div className="flex h-screen w-full overflow-hidden text-zinc-100 bg-transparent">
      {leftSidebar}

      <main className="flex-1 h-full relative flex flex-col min-w-0">
        <div className="absolute top-0 inset-x-0 z-50 flex justify-center pointer-events-none mt-0">
          {topBanner}
        </div>

        <div className="flex-1 flex items-center justify-center w-full overflow-hidden">
          {children}
        </div>
      </main>

      {rightSidebar}
    </div>
  )
}