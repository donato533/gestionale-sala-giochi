import { createClient } from '@/utils/supabase/server'

// --- Funzioni di utilità per formattare i dati ---

// Formatta i soldi in Euro (es: 12,50 €)
const formatCurrency = (amount: number | null) => {
  if (amount === null || amount === undefined) return '-'
  // Usa le impostazioni italiane per la valuta
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount)
}

// Formatta la data in modo leggibile (es: 18/12/2025, 15:30)
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  // Usa le impostazioni italiane per data e ora
  return new Intl.DateTimeFormat('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

// --- Il componente principale della pagina ---
export default async function StoricoGlobalePage() {
  // 1. Connettiamoci al database Supabase
  const supabase = await createClient()

  // 2. Eseguiamo la QUERY (la richiesta dati)
  // Chiediamo: tutti i dati dalla tabella 'storico_partite'.
  // In più, chiediamo di unire (join) i dati delle tabelle collegate:
  // - 'info_sala' per avere il nome della sala.
  // - 'tavoli' per avere il nome del tavolo.
  // Ordiniamo i risultati per 'data_inizio' in ordine decrescente (le più recenti in alto).
  const { data: partite, error } = await supabase
    .from('storico_partite')
    .select(`
      *,
      info_sala ( nome_sala ),
      tavoli ( nome )
    `)
    .order('data_inizio', { ascending: false })

  // Se c'è stato un errore nel recupero dei dati, mostriamo un messaggio
  if (error) {
    console.error("Errore nel recupero dello storico:", error)
    return <div className="p-8 text-red-600 font-bold text-center">C'è stato un errore nel caricamento dei dati. Controlla il terminale del server.</div>
  }

  // --- Disegniamo la pagina ---
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Intestazione della pagina */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center">
            <span className="mr-2">📜</span> Storico Globale Partite
          </h1>
          {/* Contatore delle partite totali */}
          <span className="bg-blue-100 text-blue-800 text-sm font-medium px-4 py-2 rounded-full shadow-sm">
            Totale Partite: <strong>{partite?.length || 0}</strong>
          </span>
        </div>

        {/* Contenitore della Tabella con stile "card" */}
        <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              {/* INTESTAZIONE DELLA TABELLA (Le colonne che abbiamo deciso) */}
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Data e Ora
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Sala Biliardo
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Tavolo
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Durata
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Incasso
                  </th>
                </tr>
              </thead>
              
              {/* CORPO DELLA TABELLA (Le righe con i dati veri) */}
              <tbody className="bg-white divide-y divide-gray-200">
                {/* Controlliamo se ci sono partite */}
                {partite && partite.length > 0 ? (
                  // Se ci sono, creiamo una riga per ogni partita
                  partite.map((partita: any) => (
                    <tr key={partita.id} className="hover:bg-blue-50 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                        {formatDate(partita.data_inizio)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {/* Usiamo il ? per evitare crash se il dato manca per qualche motivo */}
                        {partita.info_sala?.nome_sala || <span className="text-gray-400 italic">N/D</span>}
                      </td>
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {partita.tavoli?.nome || <span className="text-gray-400 italic">Tavolo rimosso</span>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {partita.durata_minuti ? <span>{partita.durata_minuti} min</span> : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                        {formatCurrency(partita.importo)}
                      </td>
                    </tr>
                  ))
                ) : (
                  // Se NON ci sono partite nel database, mostriamo un messaggio
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center text-gray-500 bg-gray-50">
                      <div className="flex flex-col items-center">
                        <span className="text-4xl mb-4">📭</span>
                        <p className="text-xl font-medium text-gray-700">Nessuna partita registrata nello storico.</p>
                        <p className="text-sm mt-2 text-gray-500">Appena i gestori inizieranno a chiudere i tavoli, i dati appariranno qui automaticamente.</p>
                      </div>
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