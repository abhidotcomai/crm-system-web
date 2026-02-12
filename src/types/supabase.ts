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
      users: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          role: 'admin' | 'agent'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          role?: 'admin' | 'agent'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          role?: 'admin' | 'agent'
          created_at?: string
          updated_at?: string
        }
      }
      leads: {
        Row: {
          id: string
          mobile_number: string
          name: string | null
          lead_score: number
          last_summary: string | null
          source: 'Meta' | 'IVR' | 'Manual'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          mobile_number: string
          name?: string | null
          lead_score?: number
          last_summary?: string | null
          source?: 'Meta' | 'IVR' | 'Manual'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          mobile_number?: string
          name?: string | null
          lead_score?: number
          last_summary?: string | null
          source?: 'Meta' | 'IVR' | 'Manual'
          created_at?: string
          updated_at?: string
        }
      }
      call_logs: {
        Row: {
          id: string
          lead_id: string
          agent_id: string
          status: 'Connected' | 'Not Connected'
          sub_status: string | null
          remarks: string | null
          auto_summary: string | null
          call_time: string | null
          created_at: string
        }
        Insert: {
          id?: string
          lead_id: string
          agent_id: string
          status: 'Connected' | 'Not Connected'
          sub_status?: string | null
          remarks?: string | null
          auto_summary?: string | null
          call_time?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          lead_id?: string
          agent_id?: string
          status?: 'Connected' | 'Not Connected'
          sub_status?: string | null
          remarks?: string | null
          auto_summary?: string | null
          call_time?: string | null
          created_at?: string
        }
      }
      blocked_numbers: {
        Row: {
          id: string
          mobile_number: string
          reason: string | null
          blocked_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          mobile_number: string
          reason?: string | null
          blocked_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          mobile_number?: string
          reason?: string | null
          blocked_by?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_: string]: never
    }
    Functions: {
      [_: string]: never
    }
    Enums: {
      [_: string]: never
    }
  }
}
