import { createApp } from 'vue'
import './style.css' // 确保这里引入了你的全局样式
import App from './App.vue'
import router from './router' // 关键：引入路由配置

const app = createApp(App)
app.use(router) // 关键：挂载路由
app.mount('#app')