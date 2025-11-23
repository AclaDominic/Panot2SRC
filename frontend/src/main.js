import { createApp } from 'vue'
import App from './App.vue'
import { io } from 'socket.io-client'

// Create Socket.IO connection
const socket = io('http://localhost:3000')

// Create Vue app
const app = createApp(App)

// Provide socket instance to all components
app.provide('socket', socket)

app.mount('#app')

