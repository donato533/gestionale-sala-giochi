import { createClient } from '../../utils/supabase/server'
import { redirect } from 'next/navigation'
import { createBooking } from './actions'
import Link from 'next/link'
import { Calendar, Clock, LayoutGrid, ArrowLeft } from 'lucide-react'

// CORREZIONE 1: Aggiunto { searchParams }: any per leggere gli errori
export default async function BookingPage({ searchParams }: any) {
  // CORREZIONE 2: Inizializzazione Supabase
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // CORREZIONE 3: (profile as any) per evitare errore status
  if ((profile as any)?.status !== 'active') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-4 text-center">
        <h1 className="text-2xl font-bold text-amber-500 mb-2">Account non Attivo</h1>
        <p className="text-slate-400 mb-6">
          Il tuo account è in attesa di approvazione o è stato disabilitato.
          <br />
          Contatta l'amministratore per maggiori informazioni.
        </p>
        <Link
          href="/"
          className="px-4 py-2 bg-slate-800 text-white rounded hover:bg-slate-700 transition-colors"
        >
          Torna alla Home
        </Link>
      </div>
    )
  }

  // Recupera i tavoli attivi
  const { data: tables } = await supabase
    .from('tables')
    .select('*')
    .eq('is_active', true)
    .order('name')

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 flex justify-center">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link href="/" className="p-2 hover:bg-slate-800 rounded-full transition-colors mr-4">
            <ArrowLeft className="w-6 h-6 text-slate-400" />
          </Link>
          <h1 className="text-3xl font-bold text-white">Prenota Tavolo</h1>
        </div>

        {/* Box Errore (Se presente nei parametri) */}
        {searchParams?.error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-900/50 rounded-xl text-red-200 text-sm flex items-center gap-3 animate-pulse">
            <span className="text-xl">⚠️</span>
            <p>{searchParams.error}</p>
          </div>
        )}

        {/* Box Successo (Opzionale, se gestito via URL) */}
        {searchParams?.success && (
          <div className="mb-6 p-4 bg-emerald-900/20 border border-emerald-900/50 rounded-xl text-emerald-200 text-sm flex items-center gap-3">
            <span className="text-xl">✅</span>
            <p>{searchParams.success}</p>
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          {/* CORREZIONE 4: createBooking as any per il form */}
          <form action={createBooking as any} className="flex flex-col gap-6">
            
            {/* Selezione Tavolo */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-amber-500" />
                Scegli il Tavolo
              </label>
              <div className="relative">
                <select
                  name="tableId"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none appearance-none"
                >
                  <option value="">-- Seleziona --</option>
                  {/* CORREZIONE 5: (tables as any) e (table: any) */}
                  {(tables as any)?.map((table: any) => (
                    <option key={table.id} value={table.id} className="bg-slate-900">
                      {table.name} ({table.type === 'pool' ? 'Pool' : 'Carambola'})
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-3.5 pointer-events-none text-slate-500">
                  ▼
                </div>
              </div>
            </div>

            {/* Selezione Data */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-500" />
                Data
              </label>
              <input
                type="date"
                name="date"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>

            {/* Selezione Ora */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  Orario Inizio
                </label>
                <input
                  type="time"
                  name="time"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  Durata (min)
                </label>
                <select
                  name="duration"
                  defaultValue="60"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-amber-500 outline-none"
                >
                  <option value="30">30 min</option>
                  <option value="60">1 Ora</option>
                  <option value="90">1h 30m</option>
                  <option value="120">2 Ore</option>
                  <option value="180">3 Ore</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-[1.02] shadow-lg shadow-amber-500/20"
            >
              Conferma Prenotazione
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}