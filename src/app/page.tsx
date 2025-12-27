import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { joinRoom } from './actions'

export default async function Home({ searchParams }: { searchParams: { error?: string } }) {
  const supabase = await createClient()

  // Se sei loggato come gestore/admin, vai alla dashboard
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    redirect('/dashboard')
  }

  // Altrimenti mostra interfaccia Giocatore
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-blue-600 to-blue-800 p-4 text-white">
      
      <div className="text-center mb-10">
        <h1 className="text-5xl font-extrabold tracking-tight mb-2">TOMBOLA</h1>
        <p className="text-blue-200 text-lg">Entra e gioca subito</p>
      </div>

      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-2xl text-gray-900">
        <form action={joinRoom} className="flex flex-col gap-4">
          
          <div className="text-center mb-4">
            <label htmlFor="roomCode" className="block text-sm font-bold text-gray-700 uppercase mb-1">
              Inserisci Codice Sala
            </label>
            <input
              name="roomCode"
              id="roomCode"
              type="text"
              placeholder="Es. A7X99"
              className="w-full text-center text-3xl font-mono font-bold border-2 border-gray-300 rounded-lg p-3 focus:border-blue-500 focus:ring-blue-500 outline-none uppercase placeholder:text-gray-300"
              maxLength={5}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl text-xl transition-transform active:scale-95 shadow-lg"
          >
            ENTRA IN SALA
          </button>

          {searchParams.error && (
            <div className="mt-2 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg text-sm text-center font-medium">
              ⚠️ {searchParams.error}
            </div>
          )}

        </form>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-gray-500 text-sm mb-2">Sei un gestore?</p>
          <a href="/login" className="text-blue-600 font-bold hover:underline">
            Accedi o Registrati qui
          </a>
        </div>
      </div>
    </main>
  )
}