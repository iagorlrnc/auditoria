import React, { createContext, useContext, useEffect, useState } from "react"
import type { Session, User } from "@supabase/supabase-js"
import { supabase } from "../lib/supabase"

interface UserProfile {
  id: string
  nome: string
  cpf: string
  email: string
  slug: string
  is_admin: boolean
  status: "pendente" | "aprovado" | "recusado"
}

interface AuthContextType {
  session: Session | null
  user: User | null
  profile: UserProfile | null
  isLoading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function initialize() {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession()
        if (error) throw error

        if (mounted) {
          setSession(session)
          setUser(session?.user || null)
          if (session?.user) {
            await fetchProfile(session.user.id)
          } else {
            setIsLoading(false)
          }
        }
      } catch (error) {
        console.error("Error in initialize auth:", error)
        if (mounted) setIsLoading(false)
      }
    }

    initialize()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return

      setSession(session)
      setUser(session?.user || null)

      if (session?.user) {
        // Prevenir fetchProfile duplicado se já temos o perfil do mesmo usuário
        if (event === "SIGNED_IN" || event === "INITIAL_SESSION" || !profile) {
          await fetchProfile(session.user.id)
        }
      } else {
        setProfile(null)
        setIsLoading(false)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function fetchProfile(userId: string, retries = 3) {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", userId)
        .single()

      if (error) {
        if (retries > 0) {
          console.log(
            `Perfil não encontrado, aguardando... (${retries} tentativas restantes)`,
          )
          setTimeout(() => fetchProfile(userId, retries - 1), 1000)
          return // Prevent running finally block yet
        }
        console.error("Error fetching user profile:", error)
        setProfile(null)
      } else {
        setProfile(data as UserProfile)
      }
    } catch (error) {
      console.error("Unexpected error fetching profile:", error)
      setProfile(null)
    }

    setIsLoading(false)
  }

  const signOut = async () => {
    try {
      await supabase.auth.signOut()
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  return (
    <AuthContext.Provider
      value={{ session, user, profile, isLoading, signOut }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
