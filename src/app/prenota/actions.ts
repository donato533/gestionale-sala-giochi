'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// NOTA BENE: Il nome della funzione DEVE essere createBooking
export async function createBooking(formData: FormData) {
  const supabase = await createClient()

  // 1. Controlla se l'utente è loggato
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Devi effettuare il login per prenotare.' }
  }

  // 2. Recupera i dati dal form
  const tableId = formData.get('tableId')
  const date = formData.get('date')
  const time = formData.get('time')
  const durationStr = formData.get('duration')

  // 3. Validazione dati
  if (!tableId || !date || !time || !durationStr) {
    return { error: 'Tutti i campi sono obbligatori.' }
  }

  // 4. Calcolo Date e Orari
  const startDateTimeStr = `${date}T${time}:00`
  const startDateTime = new Date(startDateTimeStr)
  
  const durationMinutes = parseInt(durationStr as string, 10)
  const endDateTime = new Date(startDateTime.getTime() + durationMinutes * 60000)

  // 5. Inserimento nel Database
  // Usiamo "as any" per evitare blocchi di TypeScript
  const { error } = await (supabase.from('bookings') as any).insert({
    user_id: user.id,
    table_id: Number(tableId),
    start_time: startDateTime.toISOString(),
    end_time: endDateTime.toISOString(),
    status: 'confirmed', 
  })

  if (error) {
    console.error('Errore durante la prenotazione:', error)
    return { error: 'Errore durante il salvataggio della prenotazione.' }
  }

  // 6. Aggiorna la cache
  revalidatePath('/prenota')
  revalidatePath('/') 
  
  return { success: 'Prenotazione confermata con successo!' }
}