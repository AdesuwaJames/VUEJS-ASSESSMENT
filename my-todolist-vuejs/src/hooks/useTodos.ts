import { ref, onMounted } from 'vue'
import { db } from '@/lib/db'
import type { Todo } from '@/lib/db'

interface ApiTodo {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}

export const useTodos = () => {
  const todos = ref<Todo[]>([])
  const loading = ref<boolean>(true)
  const error = ref<string | null>(null)

  const getRandomPastelColor = (): string => {
    const hue = Math.floor(Math.random() * 360)
    return `hsla(${hue}, 70%, 90%, 0.5)`
  }

  const fetchAndSaveTodos = async (): Promise<void> => {
    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/todos')
      if (!res.ok) throw new Error('Failed to fetch todos')
      
      const data: ApiTodo[] = await res.json()
      
      const enhanced: Todo[] = data.slice(0, 30).map((item: ApiTodo, index: number) => ({
        id: item.id,
        title: item.title,
        completed: item.completed,
        date: new Date(2025, 5, (index % 30) + 1).toISOString(),
        bgClass: getRandomPastelColor(),
        isSynced: true,
        lastUpdated: Date.now(),
      }))

      await db.todos.bulkPut(enhanced)
      todos.value = enhanced
      loading.value = false
    } catch (err) {
      console.error('Failed to fetch todos:', err)
      error.value = err instanceof Error ? err.message : 'Unknown error occurred'
      loading.value = false
    }
  }

  const loadFromIndexedDB = async (): Promise<void> => {
    try {
      const stored = await db.todos.toArray()
      if (stored.length) {
        const sortedTodos = stored.sort((a, b) => (b.lastUpdated || 0) - (a.lastUpdated || 0))
        todos.value = sortedTodos
        loading.value = false
      } else {
        await fetchAndSaveTodos()
      }
    } catch (err) {
      console.error('Failed to load todos from IndexedDB:', err)
      error.value = err instanceof Error ? err.message : 'Unknown error occurred'
      loading.value = false
    }
  }

  const addTodo = async (todoData: Omit<Todo, 'id'>): Promise<Todo> => {
    try {
      const newTodo: Todo = {
        ...todoData,
        id: Date.now(),
      }
      
      await db.addTodo(newTodo)
      todos.value = [newTodo, ...todos.value]
      return newTodo
    } catch (err) {
      console.error('Failed to add todo:', err)
      error.value = err instanceof Error ? err.message : 'Unknown error occurred'
      throw err
    }
  }

  const updateTodo = async (id: number, updates: Partial<Todo>): Promise<void> => {
    try {
      await db.updateTodo(id, updates)
      const updatedTodos = todos.value.map(todo => 
        todo.id === id ? { ...todo, ...updates, lastUpdated: Date.now() } : todo
      )
      todos.value = updatedTodos
    } catch (err) {
      console.error('Failed to update todo:', err)
      error.value = err instanceof Error ? err.message : 'Unknown error occurred'
      throw err
    }
  }

  const deleteTodo = async (id: number): Promise<void> => {
    try {
      await db.deleteTodo(id)
      todos.value = todos.value.filter(todo => todo.id !== id)
    } catch (err) {
      console.error('Failed to delete todo:', err)
      error.value = err instanceof Error ? err.message : 'Unknown error occurred'
      throw err
    }
  }

  const toggleTodoStatus = async (id: number): Promise<void> => {
    try {
      const todo = todos.value.find(t => t.id === id)
      if (todo) {
        await updateTodo(id, { completed: !todo.completed })
      }
    } catch (err) {
      console.error('Failed to toggle todo status:', err)
      throw err
    }
  }

  const refreshTodos = async (): Promise<void> => {
    loading.value = true
    error.value = null
    await loadFromIndexedDB()
  }

  onMounted(() => {
    loadFromIndexedDB()
  })

  return {
    // State
    todos,
    loading,
    error,
    
    // Actions
    addTodo,
    updateTodo,
    deleteTodo,
    toggleTodoStatus,
    refreshTodos,
    
    // For compatibility
    setTodos: (newTodos: Todo[]) => {
      todos.value = newTodos
    }
  }
}