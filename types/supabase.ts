
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      activities: {
        Row: {
          dealId: string | null
          id: string
          notes: string | null
          text: string
          timestamp: string
          type: string
          userId: string
        }
        Insert: {
          dealId?: string | null
          id?: string
          notes?: string | null
          text: string
          timestamp?: string
          type: string
          userId: string
        }
        Update: {
          dealId?: string | null
          id?: string
          notes?: string | null
          text?: string
          timestamp?: string
          type?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_dealId_fkey"
            columns: ["dealId"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          details: string | null
          id: string
          timestamp: string
          userId: string
        }
        Insert: {
          action: string
          details?: string | null
          id?: string
          timestamp?: string
          userId: string
        }
        Update: {
          action?: string
          details?: string | null
          id?: string
          timestamp?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      cadences: {
        Row: {
          description: string
          id: string
          name: string
          ownerId: string
          steps: Json
        }
        Insert: {
          description: string
          id?: string
          name: string
          ownerId: string
          steps: Json
        }
        Update: {
          description?: string
          id?: string
          name?: string
          ownerId?: string
          steps?: Json
        }
        Relationships: [
          {
            foreignKeyName: "cadences_ownerId_fkey"
            columns: ["ownerId"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      commission_rules: {
        Row: {
          id: string
          rate: number
          threshold: number
        }
        Insert: {
          id?: string
          rate: number
          threshold: number
        }
        Update: {
          id?: string
          rate?: number
          threshold?: number
        }
        Relationships: []
      }
      contacts: {
        Row: {
          accountSummary: string | null
          companyName: string
          dealIds: string[] | null
          email: string
          id: string
          name: string
          ownerId: string
          phone: string | null
        }
        Insert: {
          accountSummary?: string | null
          companyName: string
          dealIds?: string[] | null
          email: string
          id?: string
          name: string
          ownerId: string
          phone?: string | null
        }
        Update: {
          accountSummary?: string | null
          companyName?: string
          dealIds?: string[] | null
          email?: string
          id?: string
          name?: string
          ownerId?: string
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contacts_ownerId_fkey"
            columns: ["ownerId"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_assignment_rules: {
        Row: {
          assignTo: string
          criteria: string
          id: string
          name: string
        }
        Insert: {
          assignTo: string
          criteria: string
          id?: string
          name: string
        }
        Update: {
          assignTo?: string
          criteria?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      deals: {
        Row: {
          closeDate: string
          companyName: string
          competitors: string[] | null
          healthScore: Json | null
          id: string
          lastContact: string
          latitude: number | null
          leadScore: Json | null
          longitude: number | null
          nextBestAction: Json | null
          notes: string | null
          ownerId: string | null
          probability: number
          reason: string | null
          stage: string
          stage_last_updated: string | null
          title: string
          value: number
        }
        Insert: {
          closeDate: string
          companyName: string
          competitors?: string[] | null
          healthScore?: Json | null
          id?: string
          lastContact: string
          latitude?: number | null
          leadScore?: Json | null
          longitude?: number | null
          nextBestAction?: Json | null
          notes?: string | null
          ownerId?: string | null
          probability: number
          reason?: string | null
          stage: string
          stage_last_updated?: string | null
          title: string
          value: number
        }
        Update: {
          closeDate?: string
          companyName?: string
          competitors?: string[] | null
          healthScore?: Json | null
          id?: string
          lastContact?: string
          latitude?: number | null
          leadScore?: Json | null
          longitude?: number | null
          nextBestAction?: Json | null
          notes?: string | null
          ownerId?: string | null
          probability?: number
          reason?: string | null
          stage?: string
          stage_last_updated?: string | null
          title?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "deals_ownerId_fkey"
            columns: ["ownerId"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          current: number
          id: string
          metric: string
          period: string
          target: number
          userId: string
        }
        Insert: {
          current: number
          id?: string
          metric: string
          period: string
          target: number
          userId: string
        }
        Update: {
          current?: number
          id?: string
          metric?: string
          period?: string
          target?: number
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_articles: {
        Row: {
          category: string
          content: string
          id: string
          tags: string[]
          title: string
        }
        Insert: {
          category: string
          content: string
          id?: string
          tags: string[]
          title: string
        }
        Update: {
          category?: string
          content?: string
          id?: string
          tags?: string[]
          title?: string
        }
        Relationships: []
      }
      meetings: {
        Row: {
          endTime: string
          id: string
          ownerId: string
          participants: string[]
          relatedDealId: string | null
          startTime: string
          title: string
        }
        Insert: {
          endTime: string
          id?: string
          ownerId: string
          participants: string[]
          relatedDealId?: string | null
          startTime: string
          title: string
        }
        Update: {
          endTime?: string
          id?: string
          ownerId?: string
          participants?: string[]
          relatedDealId?: string | null
          startTime?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "meetings_ownerId_fkey"
            columns: ["ownerId"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meetings_relatedDealId_fkey"
            columns: ["relatedDealId"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          id: string
          name: string
          permissions: Json
        }
        Insert: {
          id?: string
          name: string
          permissions: Json
        }
        Update: {
          id?: string
          name?: string
          permissions?: Json
        }
        Relationships: []
      }
      sales_playbooks: {
        Row: {
          description: string
          id: string
          stages: Json | null
          title: string
        }
        Insert: {
          description: string
          id?: string
          stages?: Json | null
          title: string
        }
        Update: {
          description?: string
          id?: string
          stages?: Json | null
          title?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assignedToId: string
          dealId: string | null
          dueDate: string
          id: string
          priority: string
          status: string
          title: string
        }
        Insert: {
          assignedToId: string
          dealId?: string | null
          dueDate: string
          id?: string
          priority: string
          status: string
          title: string
        }
        Update: {
          assignedToId?: string
          dealId?: string | null
          dueDate?: string
          id?: string
          priority?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assignedToId_fkey"
            columns: ["assignedToId"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_dealId_fkey"
            columns: ["dealId"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
        ]
      }
      territories: {
        Row: {
          assignedUserIds: string[] | null
          id: string
          name: string
        }
        Insert: {
          assignedUserIds?: string[] | null
          id?: string
          name: string
        }
        Update: {
          assignedUserIds?: string[] | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          avatarUrl: string
          email: string
          id: string
          name: string
          quota: number | null
          role_id: string | null
          team: string
        }
        Insert: {
          avatarUrl: string
          email: string
          id?: string
          name: string
          quota?: number | null
          role_id: string | null
          team: string
        }
        Update: {
          avatarUrl?: string
          email?: string
          id?: string
          name?: string
          quota?: number | null
          role_id?: string | null
          team?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never
