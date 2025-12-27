import { createClient } from '@/utils/supabase/server'

// Funzione per formattare i soldi in Euro (es: 12,50 €)
const formatCurrency = (amount: number | null) => {
  if (amount === null || amount === undefined) return '-'
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount)
}

// Funzione per formattare la data in modo leggibile (es: 18/12/2025, 15:30)
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

export default async function StoricoGlobalePage() {
  // 1. Connettiamoci al database
  const supabase = await createClient()

  // 2. Eseguiamo la QUERY (la richiesta dati)
  // Chiediamo: la tabella 'storico_partite', unendo le informazioni
  // dalla tabella 'info_sala' (per il nome sala) e 'tavoli' (per il nome tavolo).
  // Ordiniamo per 'data_inizio' decrescente (le più recenti in alto).
  const { data: partite, error } = await supabase
    .from('storico_partite')
    .select(`
      *,
      info_sala ( nome_sala ),
      tavoli ( nome )
    `)
    .order('data_inizio', { ascending: false })

  if (error) {
    console.error("Errore nel recupero dello storico:", error)
    return <div className="p-8 text-red-600">C'è stato un errore nel caricamento dei dati. Controlla il terminale.</div>
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            📜 Storico Globale Partite
          </h1>
          <span className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
            Totale Partite: {partite?.length || 0}
          </span>
        </div>

        {/* Contenitore della Tabella con stile "card" */}
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              {/* INTESTAZIONE DELLA TABELLA (Le colonne che abbiamo deciso) */}
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data e Ora
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sala Biliardo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tavolo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Durata (min)
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Incasso
                  </th>
                </tr>
              </thead>
              
              {/* CORPO DELLA TABELLA (Le righe con i dati veri) */}
              <tbody className="bg-white divide-y divide-gray-200">
                {partite && partite.length > 0 ? (
                  partite.map((partita: any) => (
                    <tr key={partita.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(partita.data_inizio)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {/* Usiamo il ? per evitare errori se il dato manca */}
                        {partita.info_sala?.nome_sala || 'N/D'}
                      </td>
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {partita.tavoli?.nome || 'Tavolo rimosso'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                        {partita.durata_minuti ? `${partita.durata_minuti} min` : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                        {formatCurrency(partita.importo)}
                      </td>
                    </tr>
                  ))
                ) : (
                  // Se non ci sono partite nel database
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      <p className="text-lg">Nessuna partita registrata nello storico.</p>
                      <p className="text-sm mt-2">Appena i gestori inizieranno a chiudere i tavoli, i dati appariranno qui.</p>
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