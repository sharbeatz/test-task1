import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import 'element-plus/dist/index.css'
// Импортируем ECharts
import * as echarts from 'echarts'

const app = createApp(App)

// Добавляем echarts в глобальные свойства
app.config.globalProperties.$echarts = echarts

app.use(router)
app.mount('#app')
