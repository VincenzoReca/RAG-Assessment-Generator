'use client'

import { useRouter } from 'next/navigation'
import Button from '../ui/Button'

export default function Hero() {
  const router = useRouter()

  return (
    <section className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-4 text-center">
      <div className="inline-block px-3 py-1 mb-6 border border-gray-700 rounded-full text-xs font-mono text-gray-400 tracking-widest uppercase">
        RAG Workspace
      </div>
      
      <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
        Interroga i Tuoi File
      </h1>
      
      <p className="max-w-2xl text-lg md:text-xl text-gray-400 mb-10 leading-relaxed">
        Carica i tuoi documenti, appunti o manuali per ottenere risposte precise, immediate e contestualizzate. Nessuna configurazione complessa, privacy completa.
      </p>
      
      <div className="flex flex-col sm:flex-row gap-4">
        <Button 
          variant="primary" 
          onClick={() => router.push('/register')}
        >
          Registrati
        </Button>
        <Button 
          variant="outline" 
          onClick={() => router.push('/login')}
        >
          Accedi
        </Button>
      </div>
    </section>
  )
}