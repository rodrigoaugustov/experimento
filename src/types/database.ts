// Gerado por `npm run db:types`. Versão inicial escrita à mão; será substituída pela gerada do banco.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      infra_notes: {
        Row: { id: string; owner_id: string; title: string; body: string; done: boolean; created_at: string; updated_at: string }
        Insert: { id?: string; owner_id?: string; title: string; body?: string; done?: boolean; created_at?: string; updated_at?: string }
        Update: { id?: string; owner_id?: string; title?: string; body?: string; done?: boolean; created_at?: string; updated_at?: string }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { infra_seed_notes: { Args: Record<string, never>; Returns: number } }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
