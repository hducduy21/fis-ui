import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { userApi } from '../api/user'
import { useAuth } from './AuthContext'
import type { UserProfileResponse } from '../api/types'

interface UserProfileContextValue {
  profile: UserProfileResponse | null
  loading: boolean
  /** The last load failed (network, 5xx or an unsuccessful envelope) and no profile is held. */
  failed: boolean
  refetch: () => void
}

const UserProfileContext = createContext<UserProfileContextValue>({
  profile: null,
  loading: false,
  failed: false,
  refetch: () => {},
})

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const [loadedProfile, setProfile] = useState<UserProfileResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [failedLoad, setFailedLoad] = useState(false)
  const [tick, setTick] = useState(0)

  // Signed out: no profile; a new session or refetch starts a load (adjust state during render).
  const profile = session ? loadedProfile : null
  const [requested, setRequested] = useState<{ session: typeof session; tick: number } | null>(null)
  if (session && (requested?.session !== session || requested.tick !== tick)) {
    setRequested({ session, tick })
    setLoading(true)
    setFailedLoad(false)
  }
  if (!session && loadedProfile !== null) setProfile(null)

  useEffect(() => {
    if (!session) return
    let active = true
    userApi
      .profile()
      .then((r) => {
        if (!active) return
        if (r.success && r.data) setProfile(r.data)
        else setFailedLoad(true)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setFailedLoad(true)
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [session, tick])

  const refetch = useCallback(() => setTick((t) => t + 1), [])

  return (
    <UserProfileContext.Provider value={{ profile, loading, failed: failedLoad && profile === null, refetch }}>
      {children}
    </UserProfileContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components -- hook co-located with its provider; splitting would touch every importer (only dev fast-refresh is affected)
export function useUserProfile(): UserProfileContextValue {
  return useContext(UserProfileContext)
}
