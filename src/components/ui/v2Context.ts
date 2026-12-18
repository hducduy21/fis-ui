import { createContext, useContext } from 'react'

/** Set by V2Root (also reaches portals): shared components use it to pick their v2 look and theme. */
export const V2Context = createContext<{ dark: boolean } | null>(null)
export const useIsV2 = () => useContext(V2Context) !== null
export const useV2Dark = () => useContext(V2Context)?.dark ?? false
