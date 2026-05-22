import { useState, useEffect, useCallback } from 'react'

export function useChatManager() {
  const [companies, setCompanies] = useState([])
  const [existingCompanyNames, setExistingCompanyNames] = useState([])

  const [editingChatId, setEditingChatId] = useState(null)
  const [editingTitle, setEditingTitle] = useState('')

  const [editingCompanyOldName, setEditingCompanyOldName] = useState(null)
  const [editingCompanyTitle, setEditingCompanyTitle] = useState('')

  const fetchChats = useCallback(async () => {
    try {
      const response = await fetch('/api/chat')
      const json = await response.json()

      if (response.ok && json.success) {
        const companyNames = [...new Set(
          json.data.map((chat) => chat.Azienda || 'Senza Azienda')
        )]

        let nextCompanies = []

        setCompanies((prevCompanies) => {
          const expansionMap = new Map(
            prevCompanies.map((company) => [company.name, company.isExpanded])
          )

          const grouped = json.data.reduce((acc, chat) => {
            const compName = chat.Azienda || 'Senza Azienda'
            if (!acc[compName]) {
              acc[compName] = {
                name: compName,
                isExpanded: expansionMap.get(compName) ?? true,
                chats: []
              }
            }

            acc[compName].chats.push({ id: chat.IDChat, title: chat.Titolo })
            return acc
          }, {})

          nextCompanies = Object.values(grouped)
          return nextCompanies
        })

        setExistingCompanyNames(companyNames)
      }
    } catch (error) {
      console.error(error)
    }
  }, [])

  useEffect(() => {
    fetchChats()
  }, [fetchChats])

  const toggleCompany = (companyName) => {
    setCompanies((prevCompanies) => prevCompanies.map((company) =>
      company.name === companyName
        ? { ...company, isExpanded: !company.isExpanded }
        : company
    ))
  }

  const handleCreateChat = async (companyName, titolo = 'Nuova Chat') => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titolo,
          azienda: companyName
        })
      })

      const json = await response.json()

      if (response.ok) {
        await fetchChats()
        return json.idChat ?? json.id ?? json.IDChat ?? json.data?.IDChat ?? null
      }
    } catch (error) {
      console.error(error)
    }

    return null
  }

  const handleDeleteChat = async (idChat) => {
    try {
      const response = await fetch(`/api/chat/${idChat}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchChats()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleRenameChat = async (idChat) => {
    if (!editingTitle.trim()) {
      setEditingChatId(null)
      return
    }

    try {
      const response = await fetch(`/api/chat/${idChat}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titolo: editingTitle.trim() })
      })

      if (response.ok) {
        setEditingChatId(null)
        fetchChats()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleRenameCompany = async (oldName) => {
    if (!editingCompanyTitle.trim() || editingCompanyTitle.trim() === oldName) {
      setEditingCompanyOldName(null)
      return
    }

    try {
      const response = await fetch('/api/company', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldName, newName: editingCompanyTitle.trim() })
      })

      if (response.ok) {
        setEditingCompanyOldName(null)
        fetchChats()
      }
    } catch (error) {
      console.error(error)
    }
  }

  return {
    companies,
    existingCompanyNames,
    fetchChats,
    editingChatId,
    setEditingChatId,
    editingTitle,
    setEditingTitle,
    editingCompanyOldName,
    setEditingCompanyOldName,
    editingCompanyTitle,
    setEditingCompanyTitle,
    toggleCompany,
    handleCreateChat,
    handleDeleteChat,
    handleRenameChat,
    handleRenameCompany
  }
}
