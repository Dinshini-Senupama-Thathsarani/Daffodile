import { createCrudContext } from './createCrudContext'
import type { Task } from '@/types'

const { Provider, useData } = createCrudContext<Task>('tasks', 'Task')
export const TaskProvider = Provider
export const useTasks = useData
