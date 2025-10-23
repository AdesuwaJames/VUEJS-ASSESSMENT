<template>
  <div class="flex min-h-screen w-full bg-gray-100 dark:bg-gray-900">
    <!-- Mobile backdrop -->
    <div 
      v-if="isMobile && sidebarStore.isOpen"
      class="mobile-backdrop"
      @click="sidebarStore.close()"
    ></div>
    
    <AppSidebar 
      :visible="sidebarStore.isOpen" 
      :collapsed="sidebarStore.collapsed"
      @close-mobile="sidebarStore.close()"
    />
    
    <main 
      class="flex-1 h-screen w-full flex flex-column transition-all duration-300"
      :class="mainContentClass"
    >
      <div class="flex-row align-items-center sticky top-0 z-10 p-4 bg-gray-100 dark:bg-gray-800 flex gap-2 shadow-2">
        <Button 
          :icon="sidebarStore.isOpen ? 'pi pi-bars' : 'pi pi-bars'" 
          class="p-button-text p-button-secondary" 
          @click="toggleSidebar"
          aria-label="Toggle sidebar"
        />
        <h1 class="text-2xl font-bold m-0">My Todo List.</h1>
        
        <!-- Online status indicator -->
        <div class="ml-auto flex align-items-center gap-2">
          <i 
            class="pi" 
            :class="isOnline ? 'pi-wifi text-green-500' : 'pi-wifi-off text-yellow-500'" 
          ></i>
          <small class="text-color-secondary">
            {{ isOnline ? 'Online' : 'Offline' }}
          </small>
        </div>
      </div>
      
      <div class="flex-1 overflow-auto">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { db } from '@/lib/db'
import AppSidebar from './AppSidebar.vue'
import Button from 'primevue/button'
import { useSidebarStore } from '@/stores/sidebar'

const sidebarStore = useSidebarStore()
const isOnline = ref(navigator.onLine)
const isMobile = ref(false)

const mainContentClass = computed(() => {
  if (!sidebarStore.isOpen) return 'ml-0'
  return sidebarStore.collapsed ? 'ml-4rem' : 'ml-16rem'
})

const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
  // Auto-close sidebar on mobile when resizing to desktop
  if (!isMobile.value) {
    sidebarStore.open()
  }
}

const toggleSidebar = () => {
  if (isMobile.value) {
    sidebarStore.toggle()
  } else {
    sidebarStore.collapsed = !sidebarStore.collapsed
  }
}

const syncTodos = async (): Promise<void> => {
  try {
    const unsyncedTodos = await db.todos
      .where('isSynced')
      .equals(0)
      .toArray()

    if (unsyncedTodos.length > 0) {
      await db.todos.bulkPut(
        unsyncedTodos.map((todo) => ({
          ...todo,
          isSynced: true,
        }))
      )
      console.log(`Synced ${unsyncedTodos.length} todos`)
    }
  } catch (error) {
    console.error('Sync failed:', error)
  }
}

const handleOnline = () => {
  isOnline.value = true
  syncTodos()
}

const handleOffline = () => {
  isOnline.value = false
}

onMounted(() => {
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  window.addEventListener('resize', checkMobile)
  
  checkMobile() // Initial check

  if (navigator.onLine) {
    syncTodos()
  }
})

onUnmounted(() => {
  window.removeEventListener('online', handleOnline)
  window.removeEventListener('offline', handleOffline)
  window.removeEventListener('resize', checkMobile)
})
</script>

<style scoped>
.mobile-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1090;
}

/* Smooth transitions */
main {
  transition: margin-left 0.3s ease;
}
</style>