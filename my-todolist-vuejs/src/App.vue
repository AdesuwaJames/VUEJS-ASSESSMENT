<template>
  <div class="flex min-h-screen w-full bg-gray-100">
    <!-- Sidebar -->
    <AppSidebar />

    <!-- Main content area -->
    <main class="flex-1 flex flex-col w-full">
      <div class="flex-row items-center sticky top-0 z-10 p-4 bg-white shadow flex gap-2">
        <Button 
          icon="pi pi-bars" 
          class="p-button-text p-button-secondary" 
          @click="toggleSidebar"
        />
        <h1 class="text-2xl font-bold ml-2">My Todo List</h1>
      </div>

      <div class="flex-1 overflow-y-auto p-6">
        <!-- Online/Offline Status -->
        <Message 
          v-if="!isOnline" 
          severity="warn" 
          class="mb-4"
          :closable="false"
        >
          ⚠️ You're offline. Changes will sync when you're back online.
        </Message>

        <!-- Error Message -->
        <Message 
          v-if="error" 
          severity="error" 
          class="mb-4"
          :closable="true"
          @close="error = null"
        >
          ❌ {{ error }}
        </Message>

        <!-- Search and Add Todo Section -->
        <Card class="mb-6 ">
          <template #content>
            <div class="flex flex-column md:flex-row md:align-items-center md:justify-content-between gap-4">
              <div class="flex flex-column gap-3">
                <div class="p-inputgroup">
                  <Calendar 
                    v-model="date"
                    dateFormat="dd MM yy"
                    placeholder="June 01, 2025"
                    showIcon
                    :manualInput="false"
                    @date-select="handleDateSelect"
                  />
                </div>
              </div>

              <div class="flex gap-2 align-items-end">
                <span class="p-input-icon-left">
                  <i class="pi pi-search" />
                  <InputText 
                    v-model="searchQuery"
                    placeholder="Search by title, date, or ID..."
                    @update:modelValue="handleSearchInput"
                  />
                </span>
                <Button 
                  icon="pi pi-plus" 
                  label="Add Todo" 
                  @click="dialogVisible = true"
                />
              </div>
            </div>
          </template>
        </Card>

        <!-- Filter buttons -->
        <div class="flex gap-4 mb-6">
          <Button 
            :label="'All (' + cards.length + ')'"
            :severity="filter === 'all' ? 'primary' : 'secondary'"
            @click="setFilterAndResetPage('all')"
          />
          <Button 
            :label="'Pending (' + pendingCount + ')'"
            :severity="filter === 'pending' ? 'primary' : 'secondary'"
            @click="setFilterAndResetPage('pending')"
          />
          <Button 
            :label="'Completed (' + completedCount + ')'"
            :severity="filter === 'completed' ? 'primary' : 'secondary'"
            @click="setFilterAndResetPage('completed')"
          />
        </div>

        <!-- Todo list grid -->
        <div v-if="loading" class="flex justify-content-center align-items-center py-10">
          <ProgressSpinner />
          <span class="text-gray-500 dark:text-gray-300 text-lg font-medium ml-3">
            Loading todos...
          </span>
        </div>

    <div v-else>
  <div class="grid p-4">
    <div 
      v-for="card in paginatedCards" 
      :key="card.id" 
      class="col-12 md:col-6 lg:col-4"
    >
       <Card 
          class="todo-card hover:shadow-lg transition-all duration-300 ease-in-out border-1 surface-border"
          :style="{ backgroundColor: card.bgClass }"
          @click="goToTodo(card.id)"
        >
          <template #header>
            <div class="flex justify-between items-start mb-3">
              <h3 class="font-semibold text-lg leading-tight text-gray-800 dark:text-gray-100 line-clamp-2">
                {{ card.title }}
              </h3>
              <i
                :class="[ 
                  'pi text-gray-400 text-sm',
                  card.completed ? 'pi-check-circle text-green-500' : 'pi-clock text-yellow-500'
                ]"
              ></i>
            </div>
          </template>

          <template #content>
            <div class="space-y-2">
              <p class="text-xs text-gray-500 dark:text-gray-400">ID: {{ card.id }}</p>

              <Badge 
                :value="card.completed ? 'Completed' : 'Pending'"
                :severity="card.completed ? 'success' : 'warning'"
                @click.stop="toggleTodoStatus(card.id, $event)"
                class="cursor-pointer text-xs py-1 px-2"
              />

              <p class="text-sm text-gray-600 dark:text-gray-300 mt-3">
                {{ card.completed ? 'Task done 🎉' : 'Pending task, tap to complete.' }}
              </p>
            </div>
          </template>

          <template #footer>
            <div class="flex justify-between items-center border-t border-gray-200 dark:border-gray-700 pt-3 mt-3">
              <p class="text-xs text-gray-500 dark:text-gray-400">
                {{ formatDate(new Date(card.date)) }}
              </p>
              <Badge 
                v-if="!card.isSynced" 
                value="Offline" 
                severity="warn"
                class="text-xs py-1 px-2"
              />
            </div>
          </template>
        </Card>
    </div>
  </div>

  <!-- Empty state -->
  <div
    v-if="!loading && paginatedCards.length === 0"
    class="flex justify-content-center align-items-center py-10"
  >
    <span class="text-gray-500 dark:text-gray-300 text-lg font-medium">
      {{ searchQuery || date ? 'No todos match your filters' : 'No todos yet. Add one!' }}
    </span>
  </div>
</div>

        <!-- Pagination -->
        <Paginator
          v-if="totalPages > 1"
          :rows="itemsPerPage"
          :totalRecords="filteredCards.length"
          v-model:first="firstRecord"
          @page="onPageChange"
          class="mt-6"
        ></Paginator>
      </div>
    </main>

    <!-- Add Todo Dialog -->
    <Dialog 
      v-model:visible="dialogVisible" 
      header="Add New Todo" 
      :modal="true"
      :style="{ width: '50vw' }"
      :breakpoints="{ '960px': '75vw', '641px': '90vw' }"
    >
      <div class="flex flex-column gap-4">
        <div class="field">
          <label for="todoTitle" class="font-bold block mb-2">Todo Title</label>
          <InputText 
            id="todoTitle"
            v-model="newTodoTitle" 
            placeholder="Enter todo title"
            class="w-full"
            @keydown.enter="handleAddTodo"
          />
        </div>
        <div class="field">
          <label for="todoDate" class="font-bold block mb-2">Due Date</label>
          <Calendar 
            id="todoDate"
            v-model="newTodoDate" 
            dateFormat="dd MM yy"
            showIcon
            class="w-full"
            @keydown.enter="handleAddTodo"
          />
        </div>
        <div class="flex justify-content-end gap-2">
          <Button 
            label="Cancel" 
            icon="pi pi-times" 
            class="p-button-text" 
            @click="dialogVisible = false"
          />
          <Button 
            label="Add Todo" 
            icon="pi pi-check" 
            :disabled="!newTodoTitle.trim() || !newTodoDate"
            @click="handleAddTodo"
          />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { db } from '@/lib/db'
import AppSidebar from '@/components/AppSidebar.vue'

// Reactive state
const cards = ref([])
const dialogVisible = ref(false)
const date = ref(null)
const firstRecord = ref(0)
const itemsPerPage = 10
const loading = ref(true)
const filter = ref('all')
const searchQuery = ref('')
const newTodoTitle = ref('')
const newTodoDate = ref(null)
const isOnline = ref(true)
const error = ref(null)

const todoRouter = useRouter()


const goToTodo = (id) => {
  todoRouter.push(`/todo-list/${id}`)
}

// Computed properties
const completedCount = computed(() => cards.value.filter(card => card.completed).length)
const pendingCount = computed(() => cards.value.filter(card => !card.completed).length)

const filteredCards = computed(() => {
  return cards.value.filter((card) => {
    const matchesDate = !date.value || 
      new Date(card.date).toDateString() === new Date(date.value).toDateString()
    
    const matchesStatus = filter.value === 'all' ? true :
      filter.value === 'completed' ? card.completed : !card.completed
    
    const matchesSearch = card.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      card.id.toString().includes(searchQuery.value) ||
      formatDate(new Date(card.date)).toLowerCase().includes(searchQuery.value.toLowerCase())
    
    return matchesDate && matchesStatus && matchesSearch
  })
})

const paginatedCards = computed(() => {
  return filteredCards.value.slice(firstRecord.value, firstRecord.value + itemsPerPage)
})

const totalPages = computed(() => {
  return Math.ceil(filteredCards.value.length / itemsPerPage)
})

const currentPage = computed(() => {
  return Math.floor(firstRecord.value / itemsPerPage) + 1
})

// Utility functions
const formatDate = (date) => {
  if (!date) return ''
  return date.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

const getRandomPastelColor = () => {
  const hue = Math.floor(Math.random() * 360)
  return `hsla(${hue}, 70%, 90%, 0.5)`
}

// Methods
const toggleSidebar = () => {
  // Implement sidebar toggle logic
  console.log('Toggle sidebar')
}

const setFilterAndResetPage = (newFilter) => {
  filter.value = newFilter
  firstRecord.value = 0
}

const onPageChange = (event) => {
  firstRecord.value = event.first
}

const handleDateSelect = () => {
  // Date selection handled by v-model
}

const handleSearchInput = () => {
  firstRecord.value = 0
}

const syncOfflineTodos = async () => {
  try {
    const allTodos = await db.todos.toArray()
    const offlineTodos = allTodos.filter(todo => !todo.isSynced)
    
    if (offlineTodos.length > 0) {
      console.log('Syncing offline todos:', offlineTodos.length)
      for (const todo of offlineTodos) {
        await db.todos.update(todo.id, { isSynced: true })
      }
      cards.value = cards.value.map(todo => 
        offlineTodos.some(offlineTodo => offlineTodo.id === todo.id) 
          ? { ...todo, isSynced: true }
          : todo
      )
    }
  } catch (err) {
    console.error('Failed to sync offline todos:', err)
  }
}

const handleAddTodo = async () => {
  if (!newTodoTitle.value.trim() || !newTodoDate.value) {
    error.value = 'Please fill in both title and date'
    return
  }

  const newId = Date.now()
  const newTodo = {
    id: newId,
    title: newTodoTitle.value.trim(),
    completed: false,
    date: new Date(newTodoDate.value).toISOString(),
    bgClass: getRandomPastelColor(),
    lastUpdated: Date.now(),
    isSynced: isOnline.value,
  }

  try {
    await db.todos.add(newTodo)
    cards.value = [newTodo, ...cards.value]
    localStorage.setItem('todos', JSON.stringify(cards.value))
    
    newTodoTitle.value = ''
    newTodoDate.value = null
    dialogVisible.value = false
    error.value = null

    console.log('Todo saved successfully. Online:', isOnline.value)
  } catch (err) {
    console.error('Failed to save todo:', err)
    error.value = 'Failed to save todo. Please try again.'
    cards.value = [newTodo, ...cards.value]
    localStorage.setItem('todos', JSON.stringify(cards.value))
  }
}

const toggleTodoStatus = async (id, event) => {
  event.preventDefault()
  event.stopPropagation()
  
  const updatedCards = cards.value.map(card =>
    card.id === id ? { 
      ...card, 
      completed: !card.completed, 
      lastUpdated: Date.now(), 
      isSynced: isOnline.value 
    } : card
  )
  
  cards.value = updatedCards
  
  try {
    localStorage.setItem('todos', JSON.stringify(updatedCards))
    await db.todos.update(id, { 
      completed: !cards.value.find(c => c.id === id)?.completed,
      lastUpdated: Date.now(),
      isSynced: isOnline.value
    })
  } catch (err) {
    console.error('Failed to update todo:', err)
    error.value = 'Failed to update todo status.'
  }
}

// Lifecycle
onMounted(() => {
  isOnline.value = navigator.onLine
  
  const handleOnline = () => {
    isOnline.value = true
    syncOfflineTodos()
  }
  
  const handleOffline = () => {
    isOnline.value = false
  }

  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)

  onUnmounted(() => {
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
  })

  loadData()
})

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    const localTodos = await db.todos.toArray()
    
    if (localTodos.length > 0) {
      const sortedTodos = localTodos.sort((a, b) =>
        (b.lastUpdated ?? 0) - (a.lastUpdated ?? 0)
      )
      cards.value = sortedTodos
      loading.value = false
      return
    }

    const todosFromStorage = localStorage.getItem('todos')
    if (todosFromStorage) {
      const data = JSON.parse(todosFromStorage)
      cards.value = data
      await db.todos.bulkPut(data)
      loading.value = false
      return
    }

    if (isOnline.value) {
      const response = await fetch('https://jsonplaceholder.typicode.com/todos')
      if (!response.ok) {
        throw new Error('Failed to fetch todos')
      }
      const data = await response.json()

      const enhancedData = data.slice(0, 30).map((item, index) => ({
        id: item.id,
        title: item.title,
        completed: item.completed,
        date: new Date(2025, 5, (index % 30) + 1).toISOString(),
        bgClass: getRandomPastelColor(),
        lastUpdated: Date.now(),
        isSynced: true,
      }))

      const sortedData = enhancedData.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )

      localStorage.setItem('todos', JSON.stringify(sortedData))
      await db.todos.bulkPut(sortedData)
      cards.value = sortedData
    }
  } catch (err) {
    console.error('Failed to load todos:', err)
    error.value = 'Failed to load todos. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.no-underline {
  text-decoration: none;
}


:deep(.p-card-content) {
  padding: 0;
}
.todo-card {
  border-radius: 1rem;
  padding: 1rem 1.25rem;
  background-color: var(--surface-card);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.todo-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}

.todo-card h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
}

.todo-card .p-badge {
  border-radius: 8px;
  font-weight: 500;
}

.todo-card .p-card-body {
  padding: 0 !important;
}

.todo-card .p-card-content {
  padding: 0 !important;
}

</style>