'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function getSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          } catch {}
        },
      },
    }
  )
}

// --- AVVIA TAVOLO (Invariato) ---
export async function avviaTavolo(formData: FormData) {
  const id = formData.get('id')
  const supabase = await getSupabase()

  const { error } = await supabase
    .from('tavoli')
    .update({ 
      status: 'occupato', 
      ora_inizio: new Date().toISOString() 
    })
    .eq('id', id)

  if (error) console.error('Errore avvio:', error)
  revalidatePath('/dashboard')
}

// --- CHIUDI TAVOLO (Nuova versione "Intelligente") ---
export async function chiudiTavolo(formData: FormData) {
  const id = formData.get('id')
  const supabase = await getSupabase()

  // 1. Recuperiamo i dati del tavolo (Orario inizio e Tariffa)
  const { data: tavolo, error: fetchError } = await supabase
    .from('tavoli')
    .select('*')
    .eq('id', id)
    .single()

  if (fetchError || !tavolo || !tavolo.ora_inizio) {
    console.error('Errore: Impossibile recuperare i dati del tavolo')
    return
  }

  // 2. Calcoli Matematici
  const inizio = new Date(tavolo.ora_inizio).getTime()
  const fine = new Date().getTime()
  const differenzaMs = fine - inizio
  
  // Calcolo ore (es. 1.5 ore per 1h 30min)
  const oreGiocate = differenzaMs / (1000 * 60 * 60)
  
  // Calcolo Prezzo (Tariffa Default 10€ se manca nel DB)
  const tariffa = tavolo.tariffa_oraria || 10 
  
  // Arrotondiamo a 2 decimali (es. 12.50)
  const importoDaPagare = Math.round((oreGiocate * tariffa) * 100) / 100

  // 3. Salviamo nello STORICO
  const { error: historyError } = await supabase
    .from('storico_partite')
    .insert({
      nome_tavolo: tavolo.nome,
      tipo_gioco: tavolo.tipo,
      ora_inizio: tavolo.ora_inizio,
      ora_fine: new Date().toISOString(), // Ora attuale
      importo: importoDaPagare
    })

  if (historyError) {
    console.error('Errore salvataggio storico:', historyError)
    // Non blocchiamo la chiusura, ma stampiamo l'errore
  }

  // 4. Liberiamo il tavolo (RESET)
  const { error: updateError } = await supabase
    .from('tavoli')
    .update({ 
      status: 'libero', 
      ora_inizio: null 
    })
    .eq('id', id)

  if (updateError) console.error('Errore chiusura tavolo:', updateError)

  revalidatePath('/dashboard')
}
// ... (tutto il codice precedente resta uguale) ...

// --- NUOVA AZIONE: AGGIORNA TARIFFA ---
export async function aggiornaTariffa(formData: FormData) {
  const id = formData.get('id')
  const tariffa = formData.get('tariffa')
  
  const supabase = await getSupabase()

  const { error } = await supabase
    .from('tavoli')
    .update({ tariffa_oraria: tariffa })
    .eq('id', id)

  if (error) console.error('Errore aggiornamento tariffa:', error)

  revalidatePath('/dashboard')
}