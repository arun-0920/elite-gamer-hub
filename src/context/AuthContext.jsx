import { createContext, useState, useEffect, useContext } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext()

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user)
        
        // Fetch profile
        supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
          .then(({ data }) => {
            if (data) {
              setProfile(data)
            } else {
              // Create profile from metadata if not exists
              setProfile({
                id: session.user.id,
                username: session.user.user_metadata?.username || session.user.email?.split('@')[0],
                user_type: session.user.user_metadata?.user_type || 'player',
                email: session.user.email,
              })
            }
            setLoading(false)
          })
          .catch(() => {
            // If profile fetch fails, use metadata
            setProfile({
              id: session.user.id,
              username: session.user.user_metadata?.username || session.user.email?.split('@')[0],
              user_type: session.user.user_metadata?.user_type || 'player',
              email: session.user.email,
            })
            setLoading(false)
          })
      } else {
        setLoading(false)
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null)
        setProfile(null)
        setLoading(false)
        return
      }

      if (session?.user) {
        setUser(session.user)
        
        supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
          .then(({ data }) => {
            if (data) {
              setProfile(data)
            } else {
              setProfile({
                id: session.user.id,
                username: session.user.user_metadata?.username || session.user.email?.split('@')[0],
                user_type: session.user.user_metadata?.user_type || 'player',
                email: session.user.email,
              })
            }
          })
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const login = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return { success: false, error: error.message }
      return { success: true, data }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  const register = async (email, password, username, userType) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username, user_type: userType } }
      })
      if (error) return { success: false, error: error.message }
      return { success: true, data }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  const logout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}