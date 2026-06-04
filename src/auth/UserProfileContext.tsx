import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { userApi } from '../api/user'
import { useAuth } from './AuthContext'
import type { UserProfileResponse } from '../api/types'

interface UserProfileContextValue {
  profile: UserProfileResponse | null
  loading: boolean
  refetch: () => void
}

const UserProfileContext = createContext<UserProfileContextValue>({
  profile: null,
  loading: false,
  refetch: () => {},
})

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const [profile, setProfile] = useState<UserProfileResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!session) {
      setProfile(null)
      return
    }
    setLoading(true)
    userApi
      .profile()
      .then((r) => {
        if (r.success && r.data) setProfile(r.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [session, tick])

  const refetch = useCallback(() => setTick((t) => t + 1), [])

  return (
    <UserProfileContext.Provider value={{ profile, loading, refetch }}>
      {children}
    </UserProfileContext.Provider>
  )
}

export function useUserProfile(): UserProfileContextValue {
  return useContext(UserProfileContext)
}
