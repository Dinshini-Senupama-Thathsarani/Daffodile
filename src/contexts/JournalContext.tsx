import { createCrudContext } from './createCrudContext'
import type { JournalEntry } from '@/types'

const { Provider, useData } = createCrudContext<JournalEntry>('journalEntries', 'Journal')
export const JournalProvider = Provider
export const useJournal = useData
