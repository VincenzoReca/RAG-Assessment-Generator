import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

export function useActiveChatSelection() {
  const router = useRouter()
  const pathname = usePathname()
  const [activeChatId, setActiveChatIdState] = useState(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const params = new URLSearchParams(window.location.search)
    const chatIdParam = params.get('chatId')
    if (!chatIdParam) {
      setActiveChatIdState(null)
      return
    }

    const parsedChatId = Number(chatIdParam)
    setActiveChatIdState(Number.isNaN(parsedChatId) ? null : parsedChatId)
  }, [])

  const setActiveChatId = (chatId) => {
    if (typeof window === 'undefined') {
      setActiveChatIdState(chatId ?? null)
      return
    }

    const nextParams = new URLSearchParams(window.location.search)

    if (chatId) {
      nextParams.set('chatId', String(chatId))
    } else {
      nextParams.delete('chatId')
    }

    const nextQuery = nextParams.toString()
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false })
    setActiveChatIdState(chatId ?? null)
  }

  return {
    activeChatId,
    setActiveChatId
  }
}
