import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import Aura from '@primeuix/themes/aura';

// PrimeVue
import PrimeVue from 'primevue/config'


// PrimeVue components
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Calendar from 'primevue/calendar'
import Dialog from 'primevue/dialog'
import Card from 'primevue/card'
import Badge from 'primevue/badge'
import Paginator from 'primevue/paginator'
import ProgressSpinner from 'primevue/progressspinner'
import Message from 'primevue/message'
import Checkbox from 'primevue/checkbox'
import Toast from 'primevue/toast'
import ToastService from 'primevue/toastservice'
import Menu from 'primevue/menu'

const app = createApp(App);
app.use(PrimeVue, {
    theme: {
        preset: Aura
    }
});
app.use(router)
app.use(PrimeVue)
// Add to your main.ts imports


app.component('Menu', Menu)
app.use(ToastService)
app.component('Checkbox', Checkbox)
app.component('Toast', Toast)
// Register PrimeVue components globally
app.component('Button', Button)
app.component('InputText', InputText)
app.component('Calendar', Calendar)
app.component('Dialog', Dialog)
app.component('Card', Card)
app.component('Badge', Badge)
app.component('Paginator', Paginator)
app.component('ProgressSpinner', ProgressSpinner)
app.component('Message', Message)

app.mount('#app')
export default router
