import { useEffect, useState } from 'react'

export function useNewChatModal(isOpen, onConfirm) {
  const [inputValue, setInputValue] = useState('')

  useEffect(() => {
    if (!isOpen) {
      setInputValue('')
    }
  }, [isOpen])

  const handleInputChange = (event) => {
    setInputValue(event.target.value)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (inputValue.trim()) {
      onConfirm(inputValue.trim())
      setInputValue('')
    }
  }

  const handleSelectExisting = (companyName) => {
    onConfirm(companyName)
    setInputValue('')
  }

  return {
    inputValue,
    setInputValue,
    handleInputChange,
    handleSubmit,
    handleSelectExisting
  }
}
