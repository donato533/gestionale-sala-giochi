'use client'

import { generateRoomCode } from '@/app/actions'
import { useTransition } from 'react'

interface GestoreViewProps {
  nomeSala: string
  codiceSala: string | null
}

export default function GestoreView({ nomeSala, codiceSala }: GestoreViewProps) {
  const [isPending, startTransition] = useTransition()

  const handleGenerate = () => {
    startTransition(async () => {
      await generateRoomCode()
    })
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow-lg border border-blue-100 text-center max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="inline-block p-4 bg-blue-50 rounded-full mb-4">
          <span className="text-4xl">🎰</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-800">La tua sala è pronta!</h2>
        <p className="text-gray-500 mt-2">
          Per iniziare a giocare, devi generare un codice univoco che darai ai tuoi giocatori.
        </p>
      </div>

      <button 
        onClick={handleGenerate}
        disabled={isPending}
        className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold py-4 px-8 rounded-xl shadow-md transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? 'Generazione in corso...' : 'APRI SALA E GENERA CODICE'}
      </button>
      
      <p className="text-xs text-gray-400 mt-6">
        Cliccando attiverai la sala "{nomeSala}" e riceverai il codice a 5 cifre.
      </p>
    </div>
  )
}