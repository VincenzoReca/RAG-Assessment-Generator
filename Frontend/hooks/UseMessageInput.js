import { useState, useRef, useCallback } from 'react'

export function useMessageInput(onSend) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef(null)

  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`
    }
  }, [])

  const handleChange = (e) => {
    setMessage(e.target.value)
    adjustHeight()
  }

  const handleSend = () => {
    if (message.trim()) {
      if (onSend) onSend(message.trim())
      setMessage('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return {
    message,
    textareaRef,
    handleChange,
    handleSend,
    handleKeyDown
  }
}