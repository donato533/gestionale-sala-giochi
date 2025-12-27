export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          role: 'admin' | 'user'
          status: 'pending' | 'active' | 'rejected'
          created_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          role?: 'admin' | 'user'
          status?: 'pending' | 'active' | 'rejected'
          created_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          role?: 'admin' | 'user'
          status?: 'pending' | 'active' | 'rejected'
          created_at?: string
        }
      }
      tables: {
        Row: {
          id: number
          name: string
          type: 'pool' | 'carambola'
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          type: 'pool' | 'carambola'
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: number
          name?: string
          type?: 'pool' | 'carambola'
          is_active?: boolean
          created_at?: string
        }
      }
      bookings: {
        Row: {
          id: number
          user_id: string
          table_id: number
          start_time: string
          end_time: string
          created_at: string
        }
        Insert: {
          id?: number
          user_id: string
          table_id: number
          start_time: string
          end_time: string
          created_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          table_id?: number
          start_time?: string
          end_time?: string
          created_at?: string
        }
      }
    }
    Enums: {
      user_role: 'admin' | 'user'
      user_status: 'pending' | 'active' | 'rejected'
      table_type: 'pool' | 'carambola'
    }
  }
}