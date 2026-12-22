import { useEffect } from 'react'

// A phone going to sleep drops its connections, and reading the chat of a meeting takes longer than the sleep delay.
export const useWakeLock = (wanted: boolean) => {
  useEffect(() => {
    if (!wanted || !('wakeLock' in navigator)) return
    let current = true
    let lock: WakeLockSentinel | null = null
    // The browser releases the lock whenever the page is hidden.
    const request = async () => {
      if (document.visibilityState !== 'visible') return
      const granted = await navigator.wakeLock.request('screen').catch(() => null)
      if (!current) return void granted?.release()
      lock = granted
    }
    void request()
    document.addEventListener('visibilitychange', request)
    return () => {
      current = false
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    }
  }, [wanted])
}
