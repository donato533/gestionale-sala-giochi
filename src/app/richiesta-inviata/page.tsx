import Link from 'next/link'
import { CheckCircle } from 'lucide-react'

export default function RequestSentPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-2xl text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle className="w-16 h-16 text-green-500" />
        </div>
        <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
          Richiesta Inviata!
        </h2>
        <p className="text-lg text-gray-600 mb-6">
          La tua richiesta di registrazione come gestore di sala è stata ricevuta correttamente.
        </p>
        <p className="text-md text-gray-600 mb-8">
          Il nostro team valuterà la tua richiesta e riceverai una notifica via email non appena il tuo account sarà stato approvato e attivato.
        </p>
        
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
        >
          Torna alla Home
        </Link>
      </div>
    </div>
  )
}