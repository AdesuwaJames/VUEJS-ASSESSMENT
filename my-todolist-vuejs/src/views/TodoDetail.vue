<template>
  <div class="w-full h-screen flex align-items-center justify-content-center bg-white dark:bg-gray-900 flex-column">
    <div class="cursor-pointer w-8 mb-5" @click="handleBack">
      <Button 
        icon="pi pi-arrow-left" 
        class="p-button-rounded p-button-secondary bg-black hover:bg-gray-800" 
      />
    </div>
    
    <Card class="p-6 w-8 max-h-30rem overflow-y-auto">
      <template #content>
        <div v-if="loading" class="flex justify-content-center align-items-center py-10">
          <ProgressSpinner />
          <span class="text-gray-500 dark:text-gray-300 text-lg font-medium ml-3">
            Loading todo...
          </span>
        </div>
        
        <div v-else-if="!todo" class="p-6 text-center">
          <p class="text-gray-500 dark:text-gray-300 text-lg font-medium">
            Todo not found...
          </p>
        </div>
        
        <div v-else>
          <div v-if="editMode" class="space-y-4">
            <div class="field">
              <label for="todo-title" class="font-bold block mb-2">Title</label>
              <InputText 
                id="todo-title"
                v-model="title" 
                aria-label="Todo title"
                placeholder="Enter todo title"
                class="w-full"
              />
            </div>
            
            <div class="field-checkbox">
              <Checkbox
                v-model="completed"
                inputId="completed"
                :binary="true"
              />
              <label for="completed" class="ml-2">
                Completed
              </label>
            </div>
            
            <div class="flex gap-2 pt-4">
              <Button 
                label="Save Changes" 
                icon="pi pi-check" 
                :disabled="!title.trim()"
                @click="handleUpdate"
              />
              <Button 
                label="Cancel" 
                icon="pi pi-times" 
                class="p-button-outlined p-button-secondary"
                @click="cancelEdit"
              />
            </div>
          </div>
          
          <div v-else class="space-y-6">
            <div class="mb-4">
              <h2 class="text-2xl font-bold break-words m-0">{{ todo.title }}</h2>
              <p class="text-gray-500 text-lg mt-2">
                ID: {{ todo.id }}
              </p>
            </div>
            
            <div class="space-y-4">
              <div class="flex align-items-center gap-2">
                <Badge 
                  :value="todo.completed ? 'Completed' : 'Pending'"
                  :severity="todo.completed ? 'success' : 'warning'"
                  class="text-sm"
                />
                <Badge 
                  v-if="!todo.isSynced" 
                  value="Offline" 
                  severity="warning" 
                  class="text-sm"
                />
              </div>
              
              <div v-if="todo.date" class="flex align-items-center gap-2 text-gray-600 dark:text-gray-400">
                <i class="pi pi-calendar"></i>
                <span>Date: {{ formatDate(todo.date) }}</span>
              </div>
              
              <div v-if="todo.lastUpdated" class="flex align-items-center gap-2 text-gray-600 dark:text-gray-400">
                <i class="pi pi-clock"></i>
                <span>Last updated: {{ formatDateTime(todo.lastUpdated) }}</span>
              </div>

              <Message 
                v-if="!isOnline" 
                severity="warn" 
                :closable="false"
                class="mt-4"
              >
                Offline mode - changes will sync when you're back online
              </Message>
            </div>
            
            <div class="flex gap-3 flex-wrap mt-6">
              <Button 
                label="Edit" 
                icon="pi pi-pencil" 
                class="flex-1 min-w-10rem"
                @click="editMode = true"
              />
              <Button 
                :label="todo.completed ? 'Mark Pending' : 'Mark Complete'" 
                icon="pi pi-check-circle" 
                class="flex-1 min-w-10rem p-button-outlined"
                @click="toggleStatus"
              />
              <Button 
                label="Delete" 
                icon="pi pi-trash" 
                class="flex-1 min-w-10rem p-button-danger"
                @click="handleDelete"
              />
            </div>
          </div>
        </div>
      </template>
    </Card>

    <!-- Confirmation Dialog for Delete -->
    <Dialog 
      v-model:visible="deleteDialogVisible" 
      header="Confirm Delete" 
      :modal="true"
      :style="{ width: '25rem' }"
    >
      <div class="confirmation-content">
        <i class="pi pi-exclamation-triangle mr-3" style="font-size: 2rem" />
        <span>Are you sure you want to delete this todo? This action cannot be undone.</span>
      </div>
      <template #footer>
        <Button 
          label="No" 
          icon="pi pi-times" 
          class="p-button-text" 
          @click="deleteDialogVisible = false"
        />
        <Button 
          label="Yes" 
          icon="pi pi-check" 
          class="p-button-danger" 
          @click="confirmDelete"
        />
      </template>
    </Dialog>

    <!-- Success Toast -->
    <Toast />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { db } from '@/lib/db'
import type { Todo } from '@/lib/db'

// PrimeVue Components
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Checkbox from 'primevue/checkbox'
import Card from 'primevue/card'
import Badge from 'primevue/badge'
import Message from 'primevue/message'
import Dialog from 'primevue/dialog'
import Toast from 'primevue/toast'
import ProgressSpinner from 'primevue/progressspinner'

const route = useRoute()
const router = useRouter()
const toast = useToast()

// Reactive state
const todo = ref<Todo | null>(null)
const editMode = ref<boolean>(false)
const title = ref<string>('')
const completed = ref<boolean>(false)
const isOnline = ref<boolean>(true)
const loading = ref<boolean>(true)
const deleteDialogVisible = ref<boolean>(false)

// Get todo ID from route params
const todoId = ref<string>(route.params.id as string)

// Utility functions
const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const formatDateTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleBack = (): void => {
  router.push('/')
}

const cancelEdit = (): void => {
  editMode.value = false
  // Reset form values
  if (todo.value) {
    title.value = todo.value.title
    completed.value = todo.value.completed
  }
}

// Load todo from multiple sources with fallback
const loadTodo = async (): Promise<void> => {
  if (!todoId.value) {
    loading.value = false
    return
  }
  
  try {
    const id = parseInt(todoId.value)
    
    // Try IndexedDB first (primary source)
    let todoFromDB = await db.todos.get(id)
    
    if (todoFromDB) {
      todo.value = todoFromDB
      title.value = todoFromDB.title
      completed.value = todoFromDB.completed
    } else {
      // Fallback to localStorage
      const storedTodos = JSON.parse(localStorage.getItem('todos') || '[]')
      const foundTodo = storedTodos.find((t: Todo) => t.id === id)
      
      if (foundTodo) {
        todo.value = foundTodo
        title.value = foundTodo.title
        completed.value = foundTodo.completed
        
        // Save to IndexedDB for future use
        await db.todos.add(foundTodo)
      }
    }
  } catch (error) {
    console.error('Failed to load todo:', error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to load todo',
      life: 3000
    })
  } finally {
    loading.value = false
  }
}

const handleUpdate = async (): Promise<void> => {
  if (!todo.value || !title.value.trim()) return
  
  const updatedTodo: Todo = { 
    ...todo.value, 
    title: title.value.trim(), 
    completed: completed.value,
    lastUpdated: Date.now(),
    isSynced: isOnline.value
  }

  try {
    // Update in IndexedDB
    await db.todos.put(updatedTodo)
    
    // Update in localStorage as backup
    const storedTodos = JSON.parse(localStorage.getItem('todos') || '[]')
    const todoIndex = storedTodos.findIndex((t: Todo) => t.id === todo.value!.id)
    if (todoIndex !== -1) {
      storedTodos[todoIndex] = updatedTodo
      localStorage.setItem('todos', JSON.stringify(storedTodos))
    }
    
    todo.value = updatedTodo
    editMode.value = false
    
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Todo updated successfully!',
      life: 3000
    })
  } catch (error) {
    console.error('Failed to update todo:', error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to update todo. Please try again.',
      life: 3000
    })
  }
}

const toggleStatus = async (): Promise<void> => {
  if (!todo.value) return
  
  const updatedTodo: Todo = { 
    ...todo.value, 
    completed: !todo.value.completed,
    lastUpdated: Date.now(),
    isSynced: isOnline.value
  }

  try {
    // Update in IndexedDB
    await db.todos.put(updatedTodo)
    
    // Update in localStorage as backup
    const storedTodos = JSON.parse(localStorage.getItem('todos') || '[]')
    const todoIndex = storedTodos.findIndex((t: Todo) => t.id === todo.value!.id)
    if (todoIndex !== -1) {
      storedTodos[todoIndex] = updatedTodo
      localStorage.setItem('todos', JSON.stringify(storedTodos))
    }
    
    todo.value = updatedTodo
    completed.value = updatedTodo.completed
    
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: `Todo marked as ${updatedTodo.completed ? 'completed' : 'pending'}!`,
      life: 3000
    })
  } catch (error) {
    console.error('Failed to update todo status:', error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to update todo status. Please try again.',
      life: 3000
    })
  }
}

const handleDelete = (): void => {
  deleteDialogVisible.value = true
}

const confirmDelete = async (): Promise<void> => {
  if (!todo.value) return
  
  try {
    // Delete from IndexedDB
    await db.todos.delete(todo.value.id)
    
    // Delete from localStorage
    const storedTodos = JSON.parse(localStorage.getItem('todos') || '[]')
    const filteredTodos = storedTodos.filter((t: Todo) => t.id !== todo.value!.id)
    localStorage.setItem('todos', JSON.stringify(filteredTodos))
    
    deleteDialogVisible.value = false
    
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Todo deleted successfully!',
      life: 3000
    })
    
    setTimeout(() => {
      router.push('/')
    }, 1000)
  } catch (error) {
    console.error('Failed to delete todo:', error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to delete todo. Please try again.',
      life: 3000
    })
  }
}

// Watch for route changes in case of direct navigation
watch(
  () => route.params.id,
  (newId) => {
    if (newId && newId !== todoId.value) {
      todoId.value = newId as string
      loading.value = true
      todo.value = null
      loadTodo()
    }
  }
)

onMounted(() => {
  // Set online status
  if (typeof window !== 'undefined') {
    isOnline.value = navigator.onLine
  }

  // Load todo data
  loadTodo()
})

// Online/offline event listeners
onMounted(() => {
  const handleOnline = (): void => {
    isOnline.value = true
    console.log('App is online')
  }
  
  const handleOffline = (): void => {
    isOnline.value = false
    console.log('App is offline')
  }

  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)

  onUnmounted(() => {
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
  })
})
</script>

<style scoped>
.break-words {
  word-break: break-word;
}

.confirmation-content {
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.p-card-content) {
  padding: 0;
}
</style>