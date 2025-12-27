import { createClient } from '@supabase/supabase-js'

// 1. Leggiamo le variabili d'ambiente
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// 2. Controllo di sicurezza: verifichiamo che esistano
if (!supabaseUrl || !supabaseKey) {
  // Questo errore apparirà nella console del browser o nel terminale se mancano i dati
  throw new Error(
    'ERRORE FATALE: Mancano le credenziali di Supabase. Controlla il file .env.local e assicurati che le variabili inizino con NEXT_PUBLIC_'
  )
}

// 3. Creiamo ed esportiamo l'istanza del client
export const supabase = createClient(supabaseUrl, supabaseKey)