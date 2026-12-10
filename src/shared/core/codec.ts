// Turns a graph of game objects into JSON and back: maps, sets, class instances, shared references,
// Infinity, and objects of the building in use, which are referred to by their path so that they
// are the very same objects once decoded.

type Encoded = unknown
type Constructor = abstract new (...args: never[]) => object

export interface CodecOptions {
  classes: Record<string, Constructor>
  // Properties holding functions or wiring: left out when encoding, filled from here when decoding.
  wiring?: Record<string, unknown>
  shared?: object
}

const pathsOf = (root: object | undefined): Map<object, string> => {
  const paths = new Map<object, string>()
  if (!root) return paths
  const walk = (value: unknown, path: string) => {
    if (typeof value !== 'object' || value === null || paths.has(value)) return
    paths.set(value, path)
    Object.entries(value).forEach(([key, child]) => walk(child, `${path}/${key}`))
  }
  walk(root, '')
  return paths
}

const resolve = (root: object, path: string): unknown =>
  path
    .split('/')
    .slice(1)
    .reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], root)

export const encode = (value: unknown, { classes, wiring = {}, shared }: CodecOptions): Encoded => {
  const names = new Map(Object.entries(classes).map(([name, ctor]) => [ctor.prototype as object, name]))
  const sharedPaths = pathsOf(shared)
  const seen = new Map<object, number>()

  const visit = (node: unknown): Encoded => {
    if (typeof node === 'number' && !Number.isFinite(node)) return { $number: String(node) }
    if (typeof node !== 'object' || node === null) return node
    const sharedPath = sharedPaths.get(node)
    if (sharedPath !== undefined) return { $shared: sharedPath }
    const ref = seen.get(node)
    if (ref !== undefined) return { $ref: ref }
    const id = seen.size
    seen.set(node, id)
    if (Array.isArray(node)) return { $id: id, $array: node.map(visit) }
    if (node instanceof Map) return { $id: id, $map: [...node].map(([k, v]) => [visit(k), visit(v)]) }
    if (node instanceof Set) return { $id: id, $set: [...node].map(visit) }
    const prototype = Object.getPrototypeOf(node)
    const name = prototype === Object.prototype ? undefined : names.get(prototype)
    if (prototype !== Object.prototype && !name) throw new Error(`Cannot encode an instance of ${prototype?.constructor?.name}`)
    const entries = Object.entries(node)
    const wired = entries.filter(([key]) => key in wiring).map(([key]) => key)
    const fields = Object.fromEntries(
      entries.filter(([key, child]) => typeof child !== 'function' && !(key in wiring)).map(([key, child]) => [key, visit(child)]),
    )
    return { $id: id, $class: name, $fields: fields, ...(wired.length ? { $wired: wired } : {}) }
  }

  return visit(value)
}

export const decode = <T>(data: Encoded, { classes, wiring = {}, shared }: CodecOptions): T => {
  const objects = new Map<number, unknown>()

  const visit = (node: unknown): unknown => {
    if (typeof node !== 'object' || node === null) return node
    const tagged = node as Record<string, unknown>
    if ('$number' in tagged) return Number(tagged.$number)
    if ('$shared' in tagged) return resolve(shared!, tagged.$shared as string)
    if ('$ref' in tagged) return objects.get(tagged.$ref as number)
    const id = tagged.$id as number
    if ('$array' in tagged) {
      const array: unknown[] = []
      objects.set(id, array)
      ;(tagged.$array as unknown[]).forEach((item) => array.push(visit(item)))
      return array
    }
    if ('$map' in tagged) {
      const map = new Map()
      objects.set(id, map)
      ;(tagged.$map as [unknown, unknown][]).forEach(([k, v]) => map.set(visit(k), visit(v)))
      return map
    }
    if ('$set' in tagged) {
      const set = new Set()
      objects.set(id, set)
      ;(tagged.$set as unknown[]).forEach((item) => set.add(visit(item)))
      return set
    }
    const name = tagged.$class as string | undefined
    const instance: Record<string, unknown> = name ? Object.create(classes[name].prototype) : {}
    objects.set(id, instance)
    ;((tagged.$wired as string[] | undefined) ?? []).forEach((key) => (instance[key] = wiring[key]))
    Object.entries(tagged.$fields as Record<string, unknown>).forEach(([key, child]) => (instance[key] = visit(child)))
    return instance
  }

  return visit(data) as T
}
