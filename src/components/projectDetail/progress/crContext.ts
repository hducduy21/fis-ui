import { createContext, useContext } from 'react'
import type { ProgressChangeRequestRef } from '../../../api/types'

export interface ProgressCrContext {
  refs: ProgressChangeRequestRef[]
  /** `/app/projects/{id}` or `/admin/projects/{id}`. */
  base: string
}

export const CrContext = createContext<ProgressCrContext>({ refs: [], base: '' })

export function useProgressCrs(): ProgressCrContext {
  return useContext(CrContext)
}
