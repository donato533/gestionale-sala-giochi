import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'

// Definiamo la struttura della Partita per TypeScript
interface Partita {
  id: number
  created_at: string
  nome_tavolo: string
  tipo_gioco: string
  ora_inizio: string
  ora_fine: string
  importo: number | null
}

export default async function StoricoPage() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
      },
    }
  )

  // 1. Controllo sicurezza
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect('/login')
  }

  // 2. Scarichiamo le ultime 50 partite (dalla più recente alla più vecchia)
  const { data: partiteRaw } = await supabase
    .from('storico_partite')
    .select('*')
    .order('ora_fine', { ascending: false })
    .limit(50)

  const partite = (partiteRaw as Partita[]) || []

  // 3. Calcoliamo il TOTALE incassato (somma di tutti gli importi visibili nella lista)
  const totaleIncasso = partite.reduce((acc, partita) => acc + (partita.importo || 0), 0)

  return (
    <div className="min-h-screen bg-gray-900 p-6 text-white">
      <div className="max-w-5xl mx-auto">
        
        {/* Intestazione con Navigazione */}
        <div className="flex justify-between items-center mb-8 border-b border-gray-700 pb-4">
          <div>
            <h1 className="text-3xl font-bold text-indigo-400">📜 Storico Partite</h1>
            <p className="text-gray-400 text-sm mt-1">Ultime 50 registrazioni</p>
          </div>
          <Link 
            href="/dashboard"
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors border border-gray-600"
          >
            ← Torna ai Tavoli
          </Link>
        </div>

        {/* CARD TOTALE INCASSO */}
        <div className="bg-gradient-to-r from-green-900 to-emerald-900 p-6 rounded-xl shadow-lg mb-8 border border-green-700/50 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold text-green-100">Incasso Totale</h2>
            <p className="text-sm text-green-300 opacity-80">Riferito alle partite in lista</p>
          </div>
          <div className="text-4xl font-bold text-white font-mono">
            € {totaleIncasso.toFixed(2)}
          </div>
        </div>

        {/* TABELLA DATI */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-750 text-gray-400 uppercase text-xs font-semibold tracking-wider bg-gray-900/50">
                <tr>
                  <th className="p-4 border-b border-gray-700">Tavolo</th>
                  <th className="p-4 border-b border-gray-700">Orario Fine</th>
                  <th className="p-4 border-b border-gray-700">Durata</th>
                  <th className="p-4 border-b border-gray-700 text-right">Incasso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {partite.map((partita) => {
                  // Calcolo rapido durata in minuti per visualizzazione
                  const start = new Date(partita.ora_inizio).getTime()
                  const end = new Date(partita.ora_fine).getTime()
                  const minuti = Math.round((end - start) / 60000)

                  return (
                    <tr key={partita.id} className="hover:bg-gray-700/50 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-white">{partita.nome_tavolo}</div>
                        <div className="text-xs text-gray-400">{partita.tipo_gioco}</div>
                      </td>
                      <td className="p-4 text-gray-300">
                        {new Date(partita.ora_fine).toLocaleString('it-IT', {
                          day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
                        })}
                      </td>
                      <td className="p-4 text-gray-300">
                        {minuti} min
                      </td>
                      <td className="p-4 text-right font-mono font-bold text-green-400 text-lg">
                        € {(partita.importo || 0).toFixed(2)}
                      </td>
                    </tr>
                  )
                })}
                
                {partite.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-12 text-center text-gray-500 italic">
                      Nessuna partita registrata nello storico.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  )
}