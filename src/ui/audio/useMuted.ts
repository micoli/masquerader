import { useSyncExternalStore } from 'react'
import { isMuted, onBusChange } from './engine/audioBus'

export const useMuted = () => useSyncExternalStore(onBusChange, isMuted)
