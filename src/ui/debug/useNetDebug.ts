import { useSyncExternalStore } from 'react'
import { loadNetDebug, subscribeNetDebug } from './netDebug'

export const useNetDebug = (): boolean => useSyncExternalStore(subscribeNetDebug, loadNetDebug)
