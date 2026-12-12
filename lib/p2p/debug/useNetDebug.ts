import { useSyncExternalStore } from 'react'
import { loadNetDebug, subscribeNetDebug } from './netPreference'

export const useNetDebug = (): boolean => useSyncExternalStore(subscribeNetDebug, loadNetDebug)
