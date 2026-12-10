import { DEFAULT_BINDINGS, parseBindings, type Bindings } from './keybindings'

const STORAGE_KEY = 'keybindings'

let current: Bindings = parseBindings(localStorage.getItem(STORAGE_KEY))
let layout: ReadonlyMap<string, string> | undefined
const listeners = new Set<() => void>()

const notify = () => listeners.forEach((listener) => listener())

type KeyboardApi = { getLayoutMap?: () => Promise<ReadonlyMap<string, string>> }

// Only some browsers expose the layout; elsewhere the labels follow the QWERTY layout.
void (navigator as Navigator & { keyboard?: KeyboardApi }).keyboard?.getLayoutMap?.().then((map) => {
  layout = map
  notify()
})

export const getBindings = (): Bindings => current

export const getLayout = () => layout

export const setBindings = (bindings: Bindings) => {
  current = bindings
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bindings))
  notify()
}

export const resetBindings = () => {
  current = DEFAULT_BINDINGS
  localStorage.removeItem(STORAGE_KEY)
  notify()
}

export const subscribeBindings = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
