import { useState } from 'react'

export function useCompanies() {
  const [companies, setCompanies] = useState([])

  const existingCompanyNames = companies.map(c => c.name)

  const addChatToCompany = (companyName) => {
    setCompanies(prev => {
      const existingIndex = prev.findIndex(c => c.name.toLowerCase() === companyName.toLowerCase())
      const newChat = { id: Date.now(), title: 'Nuova Chat' }

      if (existingIndex >= 0) {
        const updated = [...prev]
        updated[existingIndex] = {
          ...updated[existingIndex],
          isExpanded: true,
          chats: [newChat, ...updated[existingIndex].chats]
        }
        return updated
      } else {
        return [{ name: companyName, isExpanded: true, chats: [newChat] }, ...prev]
      }
    })
  }

  const toggleCompany = (companyName) => {
    setCompanies(prev => prev.map(c => 
      c.name === companyName ? { ...c, isExpanded: !c.isExpanded } : c
    ))
  }

  return {
    companies,
    existingCompanyNames,
    addChatToCompany,
    toggleCompany
  }
}