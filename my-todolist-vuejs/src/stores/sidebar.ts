import { defineStore } from 'pinia'

export const useSidebarStore = defineStore('sidebar', {
  state: () => ({
    isOpen: true,
    collapsed: false,
  }),
  
  actions: {
    toggle() {
      this.isOpen = !this.isOpen
    },
    
    open() {
      this.isOpen = true
    },
    
    close() {
      this.isOpen = false
    },
    
    toggleCollapse() {
      this.collapsed = !this.collapsed
    }
  }
})