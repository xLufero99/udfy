import { createContext, useContext } from 'react'

export const ColaContext = createContext(null)

export function useCola() {
  const ctx = useContext(ColaContext)
  if (!ctx) {
    throw new Error('useCola debe usarse dentro de <ColaProvider>')
  }
  return ctx
}
