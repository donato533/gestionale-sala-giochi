'use client'

import { estraiNumero, resetPartita } from '@/app/actions'
import { useTransition } from 'react'

interface TomboloneProps {
  numeriUsciti: number[]
}

export default function Tombolone({ numeriUsciti }: TomboloneProps) {
  const [isPending, startTransition] = useTransition()

  // Ultimo numero estratto (l'ultimo della lista)
  const ultimoNumero = numeriUsciti.length > 0 ? numeriUsciti[numeriUsciti.length - 1] : null

  const handleEstrai = () => {
    startTransition(async () => {
      await estraiNumero()
    })
  }

  const handleReset = () => {
    if (confirm('Sei sicuro di voler ricominciare la partita?')) {
      startTransition(async () => {
        await resetPartita()
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* SEZIONE COMANDI */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border">
        
        {/* Ultimo numero gigante */}
        <div className="flex items-center gap-4">
          <div className="text-sm font-bold text-gray-400 uppercase">Ultimo Estratto:</div>
          <div className={`text-5xl font-black ${ultimoNumero ? 'text-blue-600' : 'text-gray-200'}`}>
            {ultimoNumero || '--'}
          </div>
        </div>

        {/* Bottoni Azione */}
        <div className="flex gap-2">
          <button 
            onClick={handleReset}
            className="px-4 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg font-bold text-sm transition-colors"
          >
            NUOVA PARTITA
          </button>
          
          <button 
            onClick={handleEstrai}
            disabled={isPending || numeriUsciti.length >= 90}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-lg shadow-md active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all"
          >
            {isPending ? 'Pesca...' : 'ESTRAI NUMERO'}
          </button>
        </div>
      </div>

      {/* GRIGLIA 90 NUMERI */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <div className="grid grid-cols-10 gap-2 sm:gap-3">
          {Array.from({ length: 90 }, (_, i) => i + 1).map((numero) => {
            const isEstratto = numeriUsciti.includes(numero)
            const isUltimo = numero === ultimoNumero

            return (
              <div 
                key={numero}
                className={`
                  aspect-square flex items-center justify-center rounded-full font-bold text-sm sm:text-xl transition-all duration-500
                  ${isUltimo ? 'bg-yellow-400 text-black scale-110 shadow-lg ring-4 ring-yellow-200 z-10' : ''}
                  ${isEstratto && !isUltimo ? 'bg-blue-600 text-white' : ''}
                  ${!isEstratto ? 'bg-gray-100 text-gray-300' : ''}
                `}
              >
                {numero}
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}