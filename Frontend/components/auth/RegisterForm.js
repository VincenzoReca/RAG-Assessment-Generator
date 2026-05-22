'use client'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { useRegisterForm } from '../../hooks/useRegisterForm'

export default function RegisterForm() {
  const {
    step,
    formData,
    otp,
    error,
    loading,
    handleInputChange,
    handleOtpChange,
    handleRegister,
    handleVerify
  } = useRegisterForm()

  return (
    <div className="w-full max-w-md p-8 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-xl shadow-2xl transition-all duration-700 ease-in-out">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Crea Account</h2>
        <p className="text-zinc-400 text-sm">Inserisci i tuoi dati per iniziare</p>
      </div>

      {error && (
        <div className="mb-6 p-3 bg-red-950/50 border border-red-900 text-red-200 text-sm rounded-md text-center">
          {error}
        </div>
      )}

      <form onSubmit={step === 1 ? handleRegister : handleVerify} className="flex flex-col">
        <div className={`grid transition-all duration-700 ease-in-out ${step === 1 ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
          <div className="overflow-hidden flex flex-col gap-4 min-h-0">
            <div className="flex gap-4">
              <Input name="nome" value={formData.nome} onChange={handleInputChange} placeholder="Nome" required={step === 1} />
              <Input name="cognome" value={formData.cognome} onChange={handleInputChange} placeholder="Cognome" required={step === 1} />
            </div>
            <Input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="Email" required={step === 1} />
            <Input type="password" name="password" value={formData.password} onChange={handleInputChange} placeholder="Password" required={step === 1} />
          </div>
        </div>

        <div className={`grid transition-all duration-700 ease-in-out ${step === 2 ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0 mt-0'}`}>
          <div className="overflow-hidden flex flex-col gap-4 min-h-0">
            <p className="text-zinc-300 text-sm text-center">Abbiamo inviato un codice alla tua email.</p>
            <Input type="text" name="otp" value={otp} onChange={handleOtpChange} placeholder="Inserisci OTP a 6 cifre" required={step === 2} />
          </div>
        </div>

        <div className="mt-6">
          <Button variant="primary" type="submit" disabled={loading} className="w-full">
            {loading ? 'Attendi...' : step === 1 ? 'Registrati' : 'Verifica e Accedi'}
          </Button>
        </div>
      </form>
    </div>
  )
}
