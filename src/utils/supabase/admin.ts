import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database.types'

// Nota: Questo client va usato SOLO lato server (Server Actions o API Routes)
// Non esporre mai la SERVICE_ROLE_KEY al client!
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // Assicurati di avere questa var nel .env
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}