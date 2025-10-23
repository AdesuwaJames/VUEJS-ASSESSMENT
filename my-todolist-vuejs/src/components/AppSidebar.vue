<template>
  <aside 
    class="sidebar h-screen flex flex-col bg-surface-0 dark:bg-surface-900 border-r border-surface-200 dark:border-surface-700 shadow-sm transition-all duration-300 ease-in-out"
    :class="[sidebarWidthClass, visibilityClass]"
  >
    <!-- Header -->
    <header class="p-5 flex items-center justify-center border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800">
      <img
        class="transition-all duration-300 rounded-lg"
        :class="props.collapsed ? 'w-10 h-10' : 'w-28'"
        src="/logo.png"
        alt="Logo"
      />
    </header>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto py-3 px-2">
      <ul class="space-y-1">
        <li 
          v-for="item in items" 
          :key="item.title"
        >
          <router-link
            :to="item.url"
            class="flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700 transition-all duration-200 group"
            :class="{ 
              'bg-primary-500 text-white shadow-sm': $route.path === item.url 
            }"
            @click="handleMobileClick"
          >
            <i 
              :class="[
                item.icon,
                'text-lg transition-transform duration-200',
                $route.path === item.url 
                  ? 'text-white' 
                  : 'text-surface-500 group-hover:text-surface-800 dark:group-hover:text-surface-100'
              ]"
            ></i>

            <span 
              class="transition-all duration-300"
              :class="props.collapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'"
            >
              {{ item.title }}
            </span>

            <!-- Active indicator -->
            <span 
              v-if="$route.path === item.url && !props.collapsed"
              class="ml-auto w-2 h-2 bg-white rounded-full"
            ></span>
          </router-link>
        </li>
      </ul>
    </nav>

    <!-- Footer -->
    <footer class="p-4 border-t border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800">
      <div class="flex items-center gap-3" :class="{ 'justify-center': props.collapsed }">
        <div class="relative">
          <i 
            class="pi pi-circle-fill text-lg"
            :class="isOnline ? 'text-green-500 animate-pulse' : 'text-yellow-500'"
          ></i>
        </div>
        <span 
          class="text-sm font-medium text-surface-600 dark:text-surface-400 transition-all duration-300"
          :class="props.collapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'"
        >
          {{ isOnline ? 'Online' : 'Offline' }}
        </span>
      </div>

      <div 
        v-if="!props.collapsed" 
        class="mt-2 text-xs text-surface-500 dark:text-surface-400"
      >
        <div class="flex justify-between">
          <span>Last sync:</span>
          <span class="font-semibold">{{ lastSyncTime }}</span>
        </div>
      </div>
    </footer>
  </aside>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute } from 'vue-router'

interface Props {
  visible?: boolean
  collapsed?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visible: true,
  collapsed: false
})

const route = useRoute()
const isOnline = ref(navigator.onLine)
const lastSyncTime = ref('Just now')

const sidebarWidthClass = computed(() => 
  props.collapsed ? 'w-20' : 'w-72'
)

const visibilityClass = computed(() => 
  props.visible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
)

const items = [
  { title: "Home", url: "/", icon: "pi pi-home" },
  { title: "Inbox", url: "#", icon: "pi pi-inbox" },
  { title: "Calendar", url: "#", icon: "pi pi-calendar" },
  { title: "Search", url: "#", icon: "pi pi-search" },
  { title: "Settings", url: "#", icon: "pi pi-cog" },
]

const emit = defineEmits<{ 'close-mobile': [] }>()

const handleMobileClick = () => {
  if (window.innerWidth < 768) emit('close-mobile')
}

const handleOnline = () => {
  isOnline.value = true
  lastSyncTime.value = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const handleOffline = () => { isOnline.value = false }

onMounted(() => {
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
})

onUnmounted(() => {
  window.removeEventListener('online', handleOnline)
  window.removeEventListener('offline', handleOffline)
})
</script>

<style scoped>
.sidebar {
  backdrop-filter: blur(12px);
}
.sidebar::-webkit-scrollbar {
  width: 4px;
}
.sidebar::-webkit-scrollbar-thumb {
  background: var(--surface-300);
  border-radius: 4px;
}
.sidebar::-webkit-scrollbar-thumb:hover {
  background: var(--surface-400);
}
</style>
