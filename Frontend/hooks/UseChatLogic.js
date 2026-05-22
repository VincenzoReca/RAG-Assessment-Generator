import { useState, useEffect, useRef } from 'react'

export function useChatLogic(activeChatId) {
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const fetchMessages = async (idChat) => {
    if (!idChat) {
      setMessages([])
      return
    }
    
    try {
      const response = await fetch(`/api/messaggio?idChat=${idChat}`)
      const json = await response.json()
      
      if (response.ok && json.success) {
        const formatted = json.data.map(m => ({
          id: m.IDMessaggio.toString(),
          role: m.Ruolo === 'user' ? 'user' : 'assistant',
          content: m.Testo
        }))
        setMessages(formatted)
      }
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    fetchMessages(activeChatId)
  }, [activeChatId])

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  const sendMessageToChat = async (targetChatId, text, selectedSources = []) => {
    if (!text.trim() || !targetChatId) return null

    const tempId = Date.now().toString()
    setMessages(prev => [...prev, { id: tempId, role: 'user', content: text }])
    setIsLoading(true)

    try {
      const response = await fetch('/api/messaggio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          idChat: targetChatId, 
          testo: text, 
          selectedSources 
        })
      })
      const json = await response.json()

      if (response.ok && json.success) {
        setMessages(prev => [...prev, { 
          id: (Date.now() + 1).toString(), 
          role: 'assistant', 
          content: json.risposta 
        }])
        return json
      } else {
        console.error(json.error)
        alert(json.error || 'Errore invio messaggio')
        return null
      }
    } catch (error) {
      console.error(error)
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const sendMessage = async (text, selectedSources = []) => {
    if (!activeChatId) return null
    return sendMessageToChat(activeChatId, text, selectedSources)
  }

  return {
    messages,
    isLoading,
    messagesEndRef,
    sendMessage,
    sendMessageToChat
  }
}
