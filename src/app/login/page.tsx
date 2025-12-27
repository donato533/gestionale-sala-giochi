import Link from 'next/link'
import { login } from '../actions' // Importiamo la server action

// CORREZIONE FONDAMENTALE: { searchParams }: any per leggere i messaggi
export default async function LoginPage({ searchParams }: any) {
  // In Next.js recenti, searchParams potrebbe essere una Promise, quindi usiamo await per sicurezza
  const params = await searchParams
  const message = params?.message
  const isError = params?.error === 'true'
  const isSuccess = params?.success === 'true'

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-2xl">
        
        <div className="text-center">
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            Accedi al Gestionale
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Inserisci le tue credenziali
          </p>
        </div>

        {/* MESSAGGIO DI SUCCESSO (Verde) */}
        {isSuccess && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4">
            <p className="text-sm text-green-700">{message}</p>
          </div>
        )}

        {/* MESSAGGIO DI ERRORE (Rosso) */}
        {isError && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4">
            <p className="text-sm text-red-700">{message}</p>
          </div>
        )}

        {/* CORREZIONE FORM: action={login as any} */}
        <form className="mt-8 space-y-6" action={login as any}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div className="mb-4">
              <label htmlFor="email" className="sr-only">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Indirizzo Email"
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Password"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              Accedi
            </button>
          </div>

          <div className="text-center mt-4">
             <Link href="/register" className="text-sm text-indigo-600 hover:text-indigo-500">
                Non hai un account? Registrati
             </Link>
          </div>
          
           <div className="text-center mt-2">
             <Link href="/" className="text-sm text-gray-500 hover:text-gray-900">
                Torna alla Home
             </Link>
          </div>
        </form>
      </div>
    </div>
  )
}