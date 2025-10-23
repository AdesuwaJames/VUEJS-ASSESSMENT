import { createRouter, createWebHistory } from 'vue-router'
import TodoDetail from '../views/TodoDetail.vue'
const routes = [
  
 {
  path: '/todo-list/:id',
  name: 'TodoDetail',
  component: TodoDetail,
  props: true
}

]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router