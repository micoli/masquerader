import { useSyncExternalStore } from 'react'
import { getBindings, getLayout, subscribeBindings } from '../../game/bindingStore'

export const useBindings = () => useSyncExternalStore(subscribeBindings, getBindings)

export const useLayout = () => useSyncExternalStore(subscribeBindings, getLayout)
