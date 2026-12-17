import { useState } from 'react'

export const useIsTouch = (): boolean => useState(() => matchMedia('(pointer: coarse)').matches)[0]
