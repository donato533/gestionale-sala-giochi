import Link from 'next/link'
// Importiamo la server action dal file principale
import { signup } from '../actions'

// CORREZIONE 1: Manteniamo : any ai parametri come nel tuo codice
export default async function RegisterPage({ searchParams }: any) {
  const params = await searchParams
  const isError = params?.error === 'true'
  const message = params?.message

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-2xl">
        
        <div className="text-center">
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            Crea un account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Registrati per gestire la tua sala biliardo
          </p>
        </div>

        {/* CORREZIONE 2: Manteniamo 'as any' per sbloccare il pulsante */}
        <form className="mt-8 space-y-6" action={signup as any}>
          <div className="rounded-md shadow-sm -space-y-px">
            
            <div className="mb-4">
              <label htmlFor="email-address" className="sr-only">Indirizzo Email</label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Indirizzo Email"
              />
            </div>
            
            <div className="mb-4">
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                className="appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Password (min. 6 caratteri)"
              />
            </div>

            {/* --- NUOVO CAMPO INSERITO: NOME SALA --- */}
            <div className="mb-4">
               <label htmlFor="hallName" className="sr-only">Nome della Sala</label>
               <input
                 id="hallName"
                 name="hallName" // Importante: questo nome deve corrispondere nella server action
                 type="text"
                 required // Obbligatorio per l'approvazione!
                 className="appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                 placeholder="Nome della tua Sala Biliardo"
               />
            </div>
            {/* --------------------------------------- */}
            
            <div className="mt-4">
               <label htmlFor="fullName" className="sr-only">Nome Completo</label>
               <input
                 id="fullName"
                 name="fullName"
                 type="text"
                 autoComplete="name"
                 className="appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                 placeholder="Nome e Cognome (Opzionale)"
               />
            </div>

          </div>

          {isError && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4">
              <p className="text-sm text-red-700">{message || 'Errore durante la registrazione.'}</p>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              Registrati
            </button>

             <div className="text-center mt-2">
                <Link href="/login" className="text-sm text-indigo-600 hover:text-indigo-500">
                    Hai già un account? Accedi qui
                </Link>
            </div>

            <Link
              href="/" 
              className="group relative w-full flex justify-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors mt-4"
            >
              Torna alla Home
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}