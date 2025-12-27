import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export async function middleware(request) {
  // 1. Inizializza la risposta base
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  // 2. Crea il client Supabase per gestire la sessione e i cookie
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // Aggiorna i cookie sia nella richiesta che nella risposta
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value, options))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  // 3. Controlla lo stato dell'utente
  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  // --- LOGICA DI NAVIGAZIONE ---

  // CASO A: L'utente è LOGGATO
  if (user) {
    // Se cerca di andare su pagine di autenticazione (Login o Register), lo spostiamo nella Dashboard
    if (path.startsWith('/login') || path.startsWith('/register')) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    // Altrimenti può navigare ovunque
    return response
  }

  // CASO B: L'utente è OSPITE (Non loggato)
  if (!user) {
    // Definiamo le rotte pubbliche accessibili a tutti
    const isPublicRoute = 
      path === '/' ||               // Home Page
      path.startsWith('/login') ||  // Login
      path.startsWith('/register')  // Registrazione

    // Se la rotta NON è pubblica (es. /dashboard), rimandalo al Login
    if (!isPublicRoute) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return response
}

export const config = {
  // Esclude file statici e immagini dal controllo del middleware per performance
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}