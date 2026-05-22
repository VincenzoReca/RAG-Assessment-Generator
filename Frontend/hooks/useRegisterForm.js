import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function useRegisterForm() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({ nome: '', cognome: '', email: '', password: '' })
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleInputChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value })
  }

  const handleOtpChange = (event) => {
    setOtp(event.target.value)
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const data = await res.json()

      if (data.success) {
        setStep(2)
      } else {
        setError(data.error || 'Errore durante la registrazione')
      }
    } catch {
      setError('Errore di connessione al server')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, otp })
      })
      const data = await res.json()

      if (data.success) {
        router.push('/login')
      } else {
        setError(data.error || 'OTP non valido')
      }
    } catch {
      setError('Errore di connessione al server')
    } finally {
      setLoading(false)
    }
  }

  return {
    step,
    formData,
    otp,
    error,
    loading,
    handleInputChange,
    handleOtpChange,
    handleRegister,
    handleVerify
  }
}
