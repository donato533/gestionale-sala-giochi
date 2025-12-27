'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// --- LOGIN ---
export async function login(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return redirect(`/login?error=true&message=${encodeURIComponent('Credenziali non valide')}`)
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

// --- SIGNUP (Registrazione Utente) ---
export async function signup(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const hallName = formData.get('hallName') as string

  // Validazione Input
  if (!hallName || hallName.trim() === '') {
    return redirect('/register?error=true&message=Il nome della sala è obbligatorio.')
  }

  // 1. SignUp Auth (Crea l'utente nel sistema di login)
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  })

  if (authError) {
    return redirect(`/register?error=true&message=${encodeURIComponent(authError.message)}`)
  }

  // 2. Crea o Aggiorna il profilo nel Database (Upsert per sicurezza)
  if (authData.user) {
    // @ts-ignore
    const { error: profileError } = await supabase.from('profiles').upsert({
      id: authData.user.id,
      email: email,
      role: 'user', 
      status: 'pending',
      requested_hall_name: hallName,
      updated_at: new Date().toISOString(),
    })

    if (profileError) {
      console.error('Errore creazione profilo:', profileError)
      return redirect(`/register?error=true&message=${encodeURIComponent('Errore DB: ' + profileError.message)}`)
    }
  }

  revalidatePath('/', 'layout')
  redirect('/richiesta-inviata')
}

// --- LOGOUT ---
export async function signout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}

// --- APPROVAZIONE GESTORE (Solo per Super Admin) ---
export async function approveGestore(targetUserId: string, hallName: string) {
  const supabase = await createClient()

  // 1. SECURITY CHECK: Chi sta chiamando questa funzione?
  const { data: { user: currentUser } } = await supabase.auth.getUser()

  if (!currentUser) return { error: 'Non autorizzato' }

  // Verifichiamo che chi approva sia un Super Admin o Admin
  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', currentUser.id)
    .single()

  if (!adminProfile || (adminProfile.role !== 'super_admin' && adminProfile.role !== 'admin')) { 
    return { error: 'Permessi insufficienti' }
  }

  // 2. Promuovi l'utente target a Admin
  // @ts-ignore
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ status: 'active', role: 'admin' })
    .eq('id', targetUserId)

  if (profileError) {
    console.error('Errore update profilo:', profileError)
    return { error: 'Impossibile aggiornare profilo' }
  }

  // 3. Crea la Sala per il nuovo Gestore
  // @ts-ignore
  const { error: hallError } = await supabase
    .from('info_sala')
    .insert({
      gestore_id: targetUserId,
      nome_sala: hallName,
    })

  if (hallError) {
    console.error('Errore creazione sala:', hallError)
    return { error: 'Impossibile creare sala' }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

// --- GESTIONE SALA: Genera Codice (Per il Gestore) ---
export async function generateRoomCode() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  // Genera codice 5 caratteri maiuscoli
  const roomCode = Math.random().toString(36).substring(2, 7).toUpperCase()

  // @ts-ignore
  const { error } = await supabase
    .from('info_sala')
    .update({ codice_sala: roomCode })
    .eq('gestore_id', user.id)

  if (error) {
    console.error('Errore generazione codice:', error)
    return { error: 'Impossibile generare codice' }
  }

  revalidatePath('/dashboard')
  return { success: true, code: roomCode }
}

// --- LATO GIOCATORE: Entra in Sala ---
export async function joinRoom(formData: FormData) {
  const supabase = await createClient()
  
  const code = (formData.get('roomCode') as string).toUpperCase().trim()

  if (!code) return redirect('/?error=Codice obbligatorio')

  // Cerca la sala
  const { data: sala, error } = await supabase
    .from('info_sala')
    .select('codice_sala')
    .eq('codice_sala', code)
    .single()

  if (error || !sala) {
    return redirect('/?error=Codice sala non trovato')
  }

  // Reindirizza alla sala
  redirect(`/sala/${code}`)
}
// --- GIOCO: ESTRAZIONE NUMERO ---
export async function estraiNumero() {
  const supabase = await createClient()

  // 1. Identifica il gestore
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Non autenticato' }

  // 2. Recupera i numeri già usciti
  const { data: sala } = await supabase
    .from('info_sala')
    .select('numeri_estratti')
    .eq('gestore_id', user.id)
    .single()

  if (!sala) return { error: 'Sala non trovata' }

  const usciti = sala.numeri_estratti || []

  // 3. Calcola i numeri rimanenti nel bussolotto
  // (Crea un array da 1 a 90, e togli quelli già usciti)
  const tutti = Array.from({ length: 90 }, (_, i) => i + 1)
  const rimanenti = tutti.filter(n => !usciti.includes(n))

  // Se sono finiti i numeri (Tombola completata)
  if (rimanenti.length === 0) {
    return { error: 'Tutti i numeri sono stati estratti!' }
  }

  // 4. Pesca un numero a caso
  const indiceCasuale = Math.floor(Math.random() * rimanenti.length)
  const nuovoNumero = rimanenti[indiceCasuale]

  // 5. Salva nel database (aggiungi il nuovo numero alla lista)
  const nuovaLista = [...usciti, nuovoNumero]
  
  const { error } = await supabase
    .from('info_sala')
    .update({ numeri_estratti: nuovaLista })
    .eq('gestore_id', user.id)

  if (error) {
    console.error(error)
    return { error: 'Errore durante salvataggio' }
  }

  revalidatePath('/dashboard')
  return { success: true, numero: nuovoNumero }
}

// --- GIOCO: RESET ---
export async function resetPartita() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return

  await supabase
    .from('info_sala')
    .update({ numeri_estratti: [] }) // Svuota l'array
    .eq('gestore_id', user.id)

  revalidatePath('/dashboard')
}