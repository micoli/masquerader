export const CODE_LENGTH = 6

const gamePath = (code: string) => `${import.meta.env.BASE_URL}game/${code}`

export const inviteUrl = (code: string) => `${location.origin}${gamePath(code)}?join`

export const invitedCode = () => {
  const code = location.pathname.match(/\/game\/([^/]+)\/?$/)?.[1].toUpperCase()
  return code?.length === CODE_LENGTH ? code : null
}

export const isAutoJoin = () => new URLSearchParams(location.search).has('join')

// Without the join flag, the home screen only fills in the code.
export const rememberCode = (code: string) => history.replaceState(null, '', gamePath(code))
