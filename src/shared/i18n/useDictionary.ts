import { useRequestContext } from 'hono/jsx-renderer'
import type { AppEnv } from '../http/env'
import type { Dictionary } from './dictionary'

/** 描いているページの辞書。c.render の中の部品から使う */
export const useDictionary = (): Dictionary => useRequestContext<AppEnv>().var.dictionary
