import { createCrudContext } from './createCrudContext'
import type { Goal } from '@/types'

const { Provider, useData } = createCrudContext<Goal>('goals', 'Goal')
export const GoalProvider = Provider
export const useGoals = useData
