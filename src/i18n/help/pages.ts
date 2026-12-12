import type { MDXContent } from 'mdx/types'
import type { Language } from '../language'
import En from './en.mdx'
import Fr from './fr.mdx'

export const HELP_PAGES: Record<Language, MDXContent> = { fr: Fr, en: En }
