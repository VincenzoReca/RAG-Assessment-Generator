'use client'
import { useState } from 'react'
import { useLogout } from '../../hooks/useLogout'
 
export default function LeftSidebar({ activeChatId, onSelectChat, onOpenCreateChatModal, chatManager }) {
  const [isCollapsed, setIsCollapsed] = useState(true)
  const { isLoggingOut, logout } = useLogout()
  
  const {
    companies,
    editingChatId,
    setEditingChatId,
    editingTitle,
    setEditingTitle,
    editingCompanyOldName,
    setEditingCompanyOldName,
    editingCompanyTitle,
    setEditingCompanyTitle,
    toggleCompany,
    handleDeleteChat,
    handleRenameChat,
    handleRenameCompany
  } = chatManager
 
  return (
    <>
      <aside className={`h-full border-r border-zinc-800 bg-zinc-950/80 backdrop-blur-sm flex-shrink-0 z-20 transition-all duration-300 ease-in-out flex flex-col ${isCollapsed ? 'w-16' : 'w-72'}`}>
        <div className={`flex items-center p-4 border-b border-zinc-800/50 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          {!isCollapsed && <span className="text-sm font-semibold text-zinc-100">RAG Workspace</span>}
          <button onClick={() => setIsCollapsed(!isCollapsed)} className="w-8 h-8 flex items-center justify-center hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 outline-none">
            <svg className={`w-5 h-5 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>
        
        <div className="flex-1 flex flex-col py-4 items-center overflow-y-auto overflow-x-hidden w-full">
          <button 
            onClick={() => {
              if (isCollapsed) setIsCollapsed(false)
              onOpenCreateChatModal()
            }}
            className={`flex items-center justify-center hover:bg-zinc-800 rounded-xl transition-all text-zinc-300 ${isCollapsed ? 'w-10 h-10' : 'w-11/12 h-10 gap-3'}`}
          >
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            {!isCollapsed && <span className="text-sm font-medium whitespace-nowrap">Nuova Chat</span>}
          </button>
 
          {!isCollapsed && companies.length > 0 && (
            <div className="w-full mt-6">
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2 px-6">Aziende</p>
              <div className="flex flex-col w-full">
                {companies.map((company) => (
                  <div key={company.name} className="flex flex-col w-full">
                    {editingCompanyOldName === company.name ? (
                      <div className="flex items-center gap-2 w-full px-6 py-2 bg-zinc-900" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={editingCompanyTitle}
                          onChange={(e) => setEditingCompanyTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleRenameCompany(company.name)
                            if (e.key === 'Escape') setEditingCompanyOldName(null)
                          }}
                          className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-zinc-200 focus:outline-none focus:border-zinc-500 text-sm"
                          autoFocus
                        />
                        <button onClick={() => handleRenameCompany(company.name)} className="text-zinc-400 hover:text-green-400 outline-none">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        </button>
                        <button onClick={() => setEditingCompanyOldName(null)} className="text-zinc-500 hover:text-red-400 outline-none">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    ) : (
                      <div 
                        onClick={() => toggleCompany(company.name)}
                        className="group flex items-center justify-between w-full px-6 py-2 hover:bg-zinc-900 transition-colors text-zinc-300 cursor-pointer outline-none select-none"
                      >
                        <div className="flex items-center gap-3">
                          <svg className={`w-4 h-4 text-zinc-500 transition-transform ${company.isExpanded ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                          <span className="text-sm font-medium truncate max-w-[120px]">{company.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditingCompanyOldName(company.name)
                              setEditingCompanyTitle(company.name)
                            }} 
                            className="text-zinc-500 hover:text-zinc-300 outline-none opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                          <span className="text-xs text-zinc-600 bg-zinc-900 group-hover:bg-zinc-800 px-2 py-0.5 rounded-full transition-colors">{company.chats.length}</span>
                        </div>
                      </div>
                    )}
                    
                    <div className={`flex flex-col w-full overflow-hidden transition-all ${company.isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                      {company.chats.map((chat) => (
                        <div key={chat.id} className="group flex items-center justify-between w-full pl-14 pr-4 py-1.5 hover:bg-zinc-800/50 transition-colors text-sm">
                          {editingChatId === chat.id ? (
                            <div className="flex items-center gap-2 w-full pr-2">
                              <input
                                type="text"
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleRenameChat(chat.id)
                                  if (e.key === 'Escape') setEditingChatId(null)
                                }}
                                className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-zinc-200 focus:outline-none focus:border-zinc-500 text-sm"
                                autoFocus
                              />
                              <button onClick={() => handleRenameChat(chat.id)} className="text-zinc-400 hover:text-green-400 outline-none">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                              </button>
                              <button onClick={() => setEditingChatId(null)} className="text-zinc-500 hover:text-red-400 outline-none">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                              </button>
                            </div>
                          ) : (
                            <>
                              <button 
                                onClick={() => onSelectChat(chat.id)} 
                                className={`flex-1 text-left truncate pr-2 outline-none ${activeChatId === chat.id ? 'text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'}`}
                              >
                                {chat.title}
                              </button>
                              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setEditingChatId(chat.id)
                                    setEditingTitle(chat.title)
                                  }} 
                                  className="text-zinc-500 hover:text-zinc-300 outline-none"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                  </svg>
                                </button>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDeleteChat(chat.id)
                                    if (activeChatId === chat.id) onSelectChat(null)
                                  }} 
                                  className="text-zinc-500 hover:text-red-500 outline-none"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
 
        <div className="p-4 border-t border-zinc-800/50 flex flex-col items-center gap-4 text-zinc-400">        
          <button
            onClick={logout}
            disabled={isLoggingOut}
            className={`flex items-center justify-center rounded-xl transition-all text-red-500 hover:bg-red-950/30 hover:text-red-400 disabled:opacity-50 ${isCollapsed ? 'w-10 h-10' : 'w-11/12 h-10 gap-3'}`}
          >
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
            {!isCollapsed && (<span className="text-sm font-medium whitespace-nowrap">{isLoggingOut ? 'Logout...' : 'Logout'}</span>)}
          </button>
        </div>
      </aside>
    </>
  )
}
 
