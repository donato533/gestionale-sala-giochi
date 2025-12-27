import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ApproveButton from '@/components/admin/approve-button'
import GestoreView from '@/components/dashboard/gestore-view'
import Tombolone from '@/components/game/tombolone'

export default async function Dashboard() {
  const supabase = await createClient()

  // 1. Verifica Utente Autenticato
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return redirect('/login')
  }

  // 2. Recupera il Profilo Utente
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // 3. GESTIONE ROUTING BASATA SUI RUOLI

  // --- CASO A: Utente in attesa ---
  if (profile?.status === 'pending') {
    return (
      <div className="p-8 text-center min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-md max-w-md">
            <h1 className="text-2xl font-bold mb-4 text-yellow-600">⏳ Richiesta in elaborazione</h1>
            <p className="mb-4">Stiamo verificando la tua richiesta per la sala: <br/><strong className="text-lg">{profile.requested_hall_name}</strong>.</p>
            <p className="text-sm text-gray-500">Riceverai l'accesso non appena un amministratore approverà il tuo account.</p>
        </div>
      </div>
    )
  }

  // --- CASO B: Gestore Sala (Admin normale) ---
  if (profile?.role === 'admin') {
    // Recuperiamo i dati della sala
    const { data: salaInfo } = await supabase
        .from('info_sala')
        .select('*')
        .eq('gestore_id', user.id)
        .single()
    
    // Se non c'è la sala (caso raro errore db), errore
    if (!salaInfo) return <div className="p-8">Errore: Nessuna sala associata.</div>

    // Recuperiamo i numeri estratti (se null, array vuoto)
    const numeriEstratti = salaInfo.numeri_estratti || []

    return (
      <div className="max-w-6xl mx-auto p-4 sm:p-8">
        
        {/* Intestazione Sala */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4 border-b pb-4">
            <div>
                <h1 className="text-3xl font-black text-gray-900">{salaInfo.nome_sala}</h1>
                <p className="text-gray-500 mt-1">
                    Codice Sala: <span className="font-mono font-bold text-xl text-blue-600 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">{salaInfo.codice_sala || 'NON ATTIVO'}</span>
                </p>
            </div>
            <div className="text-right">
               <span className="text-xs font-bold uppercase text-gray-400">Gestore</span>
               <p className="font-medium">{profile.email}</p>
            </div>
        </div>

        {/* LOGICA VISUALIZZAZIONE:
            Se il codice sala esiste -> Mostra il GIOCO (Tombolone)
            Se il codice sala NON esiste -> Mostra il pannello per GENERARLO (GestoreView)
        */}
        {salaInfo.codice_sala ? (
           <Tombolone numeriUsciti={numeriEstratti} />
        ) : (
           <GestoreView nomeSala={salaInfo.nome_sala} codiceSala={null} />
        )}

      </div>
    )
  }

  // --- CASO C: Super Admin (Tu) ---
  if (profile?.role === 'super_admin') {
    // Fetch di TUTTI gli utenti in stato 'pending'
    const { data: pendingRequests } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'pending')

    return (
      <div className="max-w-4xl mx-auto p-8">
        <div className="bg-slate-900 text-white p-6 rounded-xl mb-8 shadow-lg">
            <h1 className="text-3xl font-bold">Pannello Super Admin</h1>
            <p className="text-slate-400">Gestisci le richieste di apertura sale.</p>
        </div>
        
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            Richieste in attesa 
            <span className="bg-red-100 text-red-600 text-sm px-2 py-0.5 rounded-full font-bold">{pendingRequests?.length || 0}</span>
        </h2>

        <div className="space-y-4">
          {pendingRequests?.length === 0 ? (
            <div className="text-center p-10 bg-gray-50 rounded-lg border border-dashed border-gray-300 text-gray-500">
                Nessuna nuova richiesta al momento.
            </div>
          ) : (
            pendingRequests?.map((request) => (
              <div key={request.id} className="border border-gray-200 p-5 rounded-lg shadow-sm bg-white flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                  <p className="font-bold text-lg text-gray-800">{request.requested_hall_name}</p>
                  <p className="text-gray-600">{request.email}</p>
                  <p className="text-xs text-gray-400 font-mono mt-1">ID: {request.id}</p>
                </div>
                
                <ApproveButton 
                  userId={request.id} 
                  hallName={request.requested_hall_name} 
                />
              </div>
            ))
          )}
        </div>
      </div>
    )
  }

  // Fallback generico
  return <div className="p-8">Ruolo utente non riconosciuto o non autorizzato.</div>
}