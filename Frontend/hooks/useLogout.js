'use client'
import { useState } from 'react'

export function useLogout() {
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const logout = async () => {
    if (isLoggingOut) return

    setIsLoggingOut(true)

    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST'
      })
      const json = await response.json()

      if (!response.ok || !json.success) {
        throw new Error(json.error || 'Errore durante il logout')
      }

      window.location.assign('/')
    } catch (error) {
      console.error(error)
      alert(error.message || 'Errore durante il logout')
      setIsLoggingOut(false)
    }
  }

  return {
    isLoggingOut,
    logout
  }
}
