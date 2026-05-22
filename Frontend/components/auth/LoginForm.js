'use client'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { useLoginForm } from '../../hooks/useLoginForm'

export default function LoginForm() {
  const { formData, error, loading, handleInputChange, handleLogin } = useLoginForm()

  return (
    <div className="w-full max-w-md p-8 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-xl shadow-2xl">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-semibold text-white mb-2">Accedi</h2>
        <p className="text-zinc-400 text-sm">Inserisci le tue credenziali</p>
      </div>

      {error && (
        <div className="mb-6 p-3 bg-red-950/50 border border-red-900 text-red-200 text-sm rounded-md text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <Input 
          type="email" 
          name="email" 
          value={formData.email} 
          onChange={handleInputChange} 
          placeholder="Email" 
          required 
        />
        <Input 
          type="password" 
          name="password" 
          value={formData.password} 
          onChange={handleInputChange} 
          placeholder="Password" 
          required 
        />

        <div className="mt-6">
          <Button variant="primary" type="submit" disabled={loading} className="w-full">
            {loading ? 'Accesso in corso...' : 'Accedi'}
          </Button>
        </div>
      </form>
    </div>
  )
}
