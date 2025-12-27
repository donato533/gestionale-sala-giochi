'use client'

import { useState } from 'react'

export default function DashboardClient({ initialTavoli }: { initialTavoli: any[] }) {
  // eslint-disable-next-line no-unused-vars
  const [tavoli, setTavoli] = useState(initialTavoli)

  const avviaTavolo = (id: number) => {
    alert(`Logica di avvio per il tavolo ${id} da implementare!`)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {tavoli.map((tavolo) => (
        <div 
          key={tavolo.id} 
          className={`
            relative p-6 rounded-xl border-2 transition-all shadow-xl
            ${tavolo.stato === 'libero' 
              ? 'bg-slate-800 border-green-600/50 hover:border-green-500' 
              : 'bg-slate-800 border-red-600/50 hover:border-red-500'}
          `}
        >
          {/* Intestazione Card */}
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold text-white">{tavolo.nome}</h3>
            <span className={`
              px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
              ${tavolo.stato === 'libero' ? 'bg-green-900 text-green-400' : 'bg-red-900 text-red-400'}
            `}>
              {tavolo.stato}
            </span>
          </div>

          {/* Dettagli */}
          <div className="mb-6 space-y-2">
            <p className="text-slate-400 text-sm">Tariffa: <span className="text-white">€{tavolo.tariffa}/h</span></p>
            
            {tavolo.stato === 'occupato' && (
              <div className="bg-slate-900 p-3 rounded border border-slate-700 mt-2">
                <p className="text-red-400 text-sm font-mono">In uso...</p>
              </div>
            )}
          </div>

          {/* Bottoni */}
          <div className="mt-auto">
            {tavolo.stato === 'libero' ? (
              <button 
                onClick={() => avviaTavolo(tavolo.id)}
                className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg transition"
              >
                ► GIOCA
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-lg">
                  BAR
                </button>
                <button className="bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 rounded-lg">
                  CHIUDI
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}