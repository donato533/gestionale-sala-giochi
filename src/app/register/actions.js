'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function signup(formData) {
  const supabase = await createClient()

  // Prendi i dati dal form
  const email = formData.get('email')
  const password = formData.get('password')
  const name = formData.get('name')

  // Invia a Supabase
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
      },
    },
  })

  if (error) {
    // Se c'è errore, torna indietro con messaggio
    redirect('/register?error=true')
  }

  // Se tutto ok, vai alla home
  revalidatePath('/', 'layout')
  redirect('/')
  // Forza aggiornamento).
}